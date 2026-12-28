// Adapter for the SDK's WASI rustc --test output. Runs as Wasm in the kit.
// Like cargo-psibase's bind_env, resolve native service calls to the matching
// test polyfills generated in this module by #[psibase::service]. Keep the
// psibase tester ABI. Libtest must run in-process. Any subprocess attempt traps.
use std::{collections::BTreeMap, convert::Infallible, fs};
use wasm_encoder::{
    self as enc,
    reencode::{utils, Error, Reencode},
};
use wasmparser::{self as parse, ExternalKind, Parser, Payload, TypeRef};

struct Bind {
    ids: Vec<u32>,
    traps: Vec<u32>,
}

impl Reencode for Bind {
    type Error = Infallible;
    fn function_index(&mut self, id: u32) -> u32 {
        self.ids[id as usize]
    }
    fn parse_import(
        &mut self,
        dst: &mut enc::ImportSection,
        item: parse::Import<'_>,
    ) -> Result<(), Error> {
        if matches!(item.module, "psibase" | "wasi_snapshot_preview1") {
            utils::parse_import(self, dst, item)?;
        }
        Ok(())
    }
    fn parse_function_section(
        &mut self,
        dst: &mut enc::FunctionSection,
        src: parse::FunctionSectionReader<'_>,
    ) -> Result<(), Error> {
        for &signature in &self.traps {
            dst.function(signature);
        }
        utils::parse_function_section(self, dst, src)
    }
    fn parse_function_body(
        &mut self,
        dst: &mut enc::CodeSection,
        src: parse::FunctionBody<'_>,
    ) -> Result<(), Error> {
        if dst.is_empty() {
            for _ in &self.traps {
                let mut fail = enc::Function::new([]);
                fail.instruction(&enc::Instruction::Unreachable);
                fail.instruction(&enc::Instruction::End);
                dst.function(&fail);
            }
        }
        utils::parse_function_body(self, dst, src)
    }
    fn parse_export(&mut self, dst: &mut enc::ExportSection, e: parse::Export<'_>) {
        if matches!(e.name, "_start" | "memory") {
            utils::parse_export(self, dst, e);
        }
    }
    fn parse_custom_section(
        &mut self,
        _: &mut enc::Module,
        _: parse::CustomSectionReader<'_>,
    ) -> Result<(), Error> {
        Ok(())
    }
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let bytes = fs::read("/tmp/raw.wasm")?;
    let mut ids = Vec::new();
    let mut exports = BTreeMap::new();
    let mut local_types = Vec::new();
    let mut links = Vec::new();
    let mut traps = Vec::new();
    let mut kept = 0;
    for block in Parser::new(0).parse_all(&bytes) {
        match block? {
            Payload::ImportSection(s) => {
                for i in s {
                    let i = i?;
                    let TypeRef::Func(sig) = i.ty else {
                        return Err("expected function import".into());
                    };
                    match (i.module, i.name) {
                        ("env", _) => {
                            links.push((ids.len(), i.name, sig));
                            ids.push(u32::MAX);
                        }
                        ("psiserve_process", "spawn" | "poll" | "wait") => {
                            traps.push((ids.len(), sig));
                            ids.push(u32::MAX);
                        }
                        ("psibase" | "wasi_snapshot_preview1", _) => {
                            ids.push(kept);
                            kept += 1;
                        }
                        (module, name) => {
                            return Err(format!("unexpected import {module}.{name}").into())
                        }
                    }
                }
            }
            Payload::FunctionSection(s) => {
                for t in s {
                    local_types.push(t?);
                }
            }
            Payload::ExportSection(s) => {
                for e in s {
                    let e = e?;
                    if e.kind == ExternalKind::Func {
                        exports.insert(e.name, e.index as usize);
                    }
                }
            }
            _ => {}
        }
    }
    let imports = ids.len();
    let first_local = kept + traps.len() as u32;
    ids.extend(first_local..first_local + local_types.len() as u32);
    for (slot, name, sig) in links {
        let &index = exports
            .get(name)
            .ok_or_else(|| format!("missing tester polyfill {name}"))?;
        if index < imports || local_types.get(index - imports) != Some(&sig) {
            return Err(format!("invalid tester polyfill signature for {name}").into());
        }
        ids[slot] = ids[index];
    }
    let mut bind = Bind {
        ids,
        traps: Vec::new(),
    };
    for (slot, sig) in traps {
        bind.ids[slot] = kept + bind.traps.len() as u32;
        bind.traps.push(sig);
    }
    let mut output = enc::Module::new();
    bind.parse_core_module(&mut output, Parser::new(0), &bytes)?;
    fs::write("/tmp/test.wasm", output.finish())?;
    Ok(())
}
