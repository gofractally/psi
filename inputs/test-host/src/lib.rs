//! A disposable Rust contract test chain. Compiled only when running tests.
//! Uses the same pinned Wasmi, services, host functions and transaction rules
//! as the browser simulator. No node, credentials or host filesystem.
#[cfg(not(feature = "live"))]
compile_error!("Enable the simulator live feature to compile the sandbox host.");
mod actions;
mod db;
mod kit;
mod meter;
mod query;
mod tester;
mod vm;
use psibase::{
    account, sha256, AccountNumber as Account, Action, ProcessTransactionArgs, Transaction,
};
use psio::{from_hex as hex, to_pssz};
use serde::Deserialize;
use serde_json::{json, Value};
use std::collections::BTreeMap;
use vm::{Chain, Runtime};
type R<T> = Result<T, String>;
fn err(e: impl ToString) -> String {
    e.to_string()
}
mod script {
    pub struct Install {
        pub account: String,
        pub wasm: String,
        pub sha256: String,
    }
}
#[derive(Deserialize)]
struct Reference {
    seed: Vec<(u32, String, String)>,
    clock: u32,
    #[serde(rename = "codeHashes")]
    hashes: BTreeMap<String, String>,
}

// The staging step appends the same baseline, events, and transaction helpers as the live runner.

fn stamp_event(id: u64, kind: u32, bytes: &mut [u8]) -> R<(usize, Option<Vec<Account>>)> {
    let ev = psibase::unpack_event(bytes).ok_or("invalid event")?;
    let bit = ev.r#type & psibase::UI_EVENT_TYPE_BITS;
    if kind > 1 || bit.count_ones() != 1 {
        return Err("incorrect event kind".into());
    }
    let mark = if kind == 0 && ev.readers.is_some() && ev.r#type & psibase::UI_EVENT_NOTIFY_BIT != 0
    {
        ev.r#type & psibase::UI_EVENT_MARK_BITS
    } else {
        0
    };
    let start = 4 + u16::from_le_bytes(bytes[4..6].try_into().unwrap()) as usize;
    bytes[start..start + 8].copy_from_slice(&id.to_le_bytes());
    bytes[start + 8..start + 16]
        .copy_from_slice(&(bit | (1u64 << (56 + kind)) | mark).to_le_bytes());
    Ok((start - 2, ev.readers))
}

fn baseline() -> R<(Reference, Value, Chain)> {
    let mut reference: Reference = serde_json::from_slice(kit::FIXTURE).map_err(err)?;
    let manifest: Value = serde_json::from_str(kit::MANIFEST).map_err(err)?;
    for entry in manifest["services"]
        .as_array()
        .ok_or("Missing service lock")?
    {
        let account = entry["account"].as_str().ok_or("Missing service name")?;
        let h = reference
            .hashes
            .get(account)
            .ok_or("Missing native service code hash")?;
        if entry["sha256"] != *h {
            return Err(format!("Native reference code differs for {account}"));
        }
    }
    let mut state = Chain {
        clock: reference.clock,
        ..Default::default()
    };
    for (d, k, v) in std::mem::take(&mut reference.seed) {
        state
            .rows
            .insert((d, hex(&k).map_err(err)?), hex(&v).map_err(err)?);
    }
    Ok((reference, manifest, state))
}

fn check_size(state: &Chain) -> R<()> {
    if state.rows.len() > 20000
        || state
            .rows
            .iter()
            .map(|((_, k), v)| k.len() + v.len())
            .sum::<usize>()
            > 8 << 20
    {
        return Err("Sandbox state limit".into());
    }
    Ok(())
}

// The fixture installs its verifiers through SetCode, including isVerify.
fn checker_row(state: &Chain, name: Account) -> R<psibase::CodeRow> {
    let bytes = state
        .rows
        .get(&(2, psio::to_key(&psibase::code_key(name))))
        .ok_or("Missing validator code row")?;
    let row: psibase::CodeRow = psio::from_pssz(bytes).map_err(err)?;
    if row.codeNum != name
        || row.vmType != 0
        || row.flags & psibase::CodeRow::IS_VERIFY == 0
        || row.codeHash == [0; 32]
    {
        return Err("Invalid validator code row".into());
    }
    Ok(row)
}

// Use the pair in force at the referenced head, just like Chain::signing_head.
// A missing claim gas row means the chain has never overridden the default.
fn claim_gas_pair(state: &Chain, head: &psibase::BlockInfo) -> R<psibase::claim_gas::Pair> {
    let row = state
        .rows
        .get(&(2, psio::to_key(&psibase::claim_gas_key())))
        .map(|bytes| psio::from_pssz::<psibase::ClaimGasRow>(bytes))
        .transpose()
        .map_err(err)?
        .unwrap_or_default();
    Ok(psibase::claim_gas::in_force(
        &row.record(),
        Some(head.header.blockNum),
    ))
}

fn transaction(
    state: &Chain,
    tx: &Transaction,
    proofs: &[Vec<u8>],
    head: &psibase::BlockInfo,
) -> R<([u8; 32], Vec<Action>, usize)> {
    if tx.claims.len() != proofs.len() {
        return Err("Missing proof".into());
    }
    // Both the native scenario and the worker always reference the current
    // head. Its full id is part of the signed hash, but not the transaction id.
    if tx.tapos.refBlockIndex != psibase::recent_block_slots(head.header.blockNum).0 {
        return Err("Transaction does not name the local head".into());
    }
    psibase::claim_gas::run_limit(
        claim_gas_pair(state, head)?,
        tx.tapos.claimBudget,
        proofs.len(),
    )
    .map_err(err)?;
    let bytes = to_pssz(tx);
    let digest = sha256(&bytes);
    let signed = psibase::signed_hash(&head.blockId, &digest);
    let mut actions = Vec::with_capacity(proofs.len() + 1);
    for (claim, proof) in tx.claims.iter().zip(proofs) {
        // Keep the by-hash action unchanged until the verifier is dispatched.
        actions.push(psibase::make_verify(&signed, claim, proof));
    }
    let body = ProcessTransactionArgs {
        transaction: psio::pssz::Nested::new(tx).map_err(err)?,
    };
    actions.push(Action {
        sender: Account::default(),
        service: account!("transact"),
        method: Default::default(),
        rawData: to_pssz(&body),
    });
    Ok((digest, actions, bytes.len()))
}
