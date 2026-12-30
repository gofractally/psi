//! The binary tester ABI is isolated from the UI session protocol. The outer
//! worker transfers bounded byte slices only. Test contracts execute under
//! the simulator's Wasmi limits, never in the tester or editor address space.
use super::*;
use psibase::{
    ActionTrace, BlockInfo, BlockTime, EmittedEvent, HttpReply, HttpRequest, MethodNumber,
    ServerWrapper, ServiceWrapper, SignedTransaction, StatusRow, TransactionTrace,
};
use std::{cell::RefCell, rc::Rc};

const LIMIT: usize = 8 << 20;
struct TestChain {
    vm: Rc<Runtime>,
    state: Chain,
    current: Vec<EmittedEvent>,
    finished: Vec<EmittedEvent>,
    producing: bool,
    first: bool,
    block_digest: [u8; 32],
    app: String,
    test_audiences: BTreeMap<String, Account>,
}

fn status(state: &mut Chain) -> R<&mut Vec<u8>> {
    state
        .rows
        .get_mut(&(2, psio::to_key(&psibase::status_key())))
        .ok_or("Missing status".into())
}

impl TestChain {
    fn boot(account: &str, service: Vec<u8>, query: Vec<u8>) -> R<Self> {
        if account.is_empty()
            || !psibase::is_account_name(account)
            || account.starts_with("x-")
            || account.contains('+')
        {
            return Err("Invalid application account".into());
        }
        let app = Account::from_exact(account).map_err(err)?;
        let mut modules = vec![(account.to_string(), service)];
        if !query.is_empty() {
            modules.push((format!("{account}+1"), query));
        }
        let vm = Runtime::live(&modules, false)?;
        let (_, _, mut state) = baseline()?;
        // Drop the scenario ledger and initialize a fresh, empty ledger with
        // the real Tokens contract. No pre-seeded balances or app records.
        let token_prefix = psio::to_key(&account!("tokens"));
        state
            .rows
            .retain(|(db, k), _| *db != 0 || !k.starts_with(&token_prefix));
        // Chain::new_account acts as Accounts in a test. As in the native
        // test fixture, use the test-only authority for this sandbox account.
        let mut calls = vec![
            actions::pack(
                account!("accounts"),
                "accounts",
                "setAuthServ",
                &json!({"authService":"auth-any"}),
            )?,
            actions::pack(
                account!("accounts"),
                "accounts",
                "newNamed",
                &json!({"name":account,"authService":"auth-any","mode":"requireNew"}),
            )?,
        ];
        if modules.len() > 1 {
            calls.push(actions::pack(app,"accounts","newAccount",
                &json!({"name":format!("{account}+1"),"authService":"auth-delg","mode":"requireNew"}))?);
        }
        calls.push(actions::pack(app, "tokens", "init", &json!({}))?);
        if let Some(reason) = vm.transact(&mut state, &calls)?.rejected {
            return Err(format!("Cannot initialize test ledger: {reason}"));
        }
        Ok(Self {
            vm,
            state,
            current: vec![],
            finished: vec![],
            producing: false,
            first: true,
            block_digest: [0; 32],
            app: account.to_owned(),
            test_audiences: Default::default(),
        })
    }
    fn finish(&mut self) -> R<()> {
        if !self.producing {
            return Ok(());
        }
        let row = status(&mut self.state)?;
        let mut st: StatusRow = psio::from_pssz(row).map_err(err)?;
        st.current.trxHash = self.block_digest;
        let mut id = sha256(&to_pssz(&st.current));
        id[..4].copy_from_slice(&st.current.blockNum.to_be_bytes());
        st.head = Some(BlockInfo {
            blockId: id,
            header: st.current.clone(),
        });
        *row = to_pssz(&st);
        self.finished.append(&mut self.current);
        self.producing = false;
        Ok(())
    }
    fn start(&mut self, requested: u32) -> R<()> {
        self.finish()?;
        let tick = if requested == 0 {
            self.state
                .clock
                .checked_add(1)
                .ok_or("Block time overflow")?
        } else {
            requested
        };
        if tick <= self.state.clock {
            return Err("Invalid new block time".into());
        }
        self.state.clock = tick;
        self.state.count = 0;
        let row = status(&mut self.state)?;
        let mut st: StatusRow = psio::from_pssz(row).map_err(err)?;
        let head = st.head.as_ref().ok_or("Missing test head")?;
        st.current.previous = head.blockId;
        st.current.commitNum = head.header.blockNum;
        st.current.blockNum = head
            .header
            .blockNum
            .checked_add(1)
            .ok_or("Block number overflow")?;
        st.current.time = BlockTime::from_ticks(tick);
        st.current.trxHash = [0; 32];
        st.current.previousDelta = None;
        *row = to_pssz(&st);
        self.producing = true;
        self.block_digest = [0; 32];
        if self.first {
            self.first = false;
            // Chain::new has no cached status yet; later start_block_at calls
            // already deliver this privileged transaction via pushTransaction.
            let action = Action {
                sender: Account::default(),
                service: account!("transact"),
                method: MethodNumber::from_name("startBlock"),
                rawData: to_pssz(&()),
            };
            if let Some(reason) = self.vm.transact(&mut self.state, &[action])?.rejected {
                return Err(reason);
            }
        }
        Ok(())
    }
    fn push(&mut self, input: &[u8]) -> R<Vec<u8>> {
        if !self.producing {
            return Err("No open block".into());
        }
        let signed: SignedTransaction = psio::from_pssz(input).map_err(err)?;
        let tx: Transaction = psio::from_pssz(signed.transaction.bytes()).map_err(err)?;
        let st: StatusRow = psio::from_pssz(status(&mut self.state)?).map_err(err)?;
        let head = st.head.as_ref().ok_or("Missing block head")?;
        if signed.subjectiveData.is_some() || !signed.proofs.is_empty() || !tx.claims.is_empty() {
            return Err("Unsupported test proof or subjective data".into());
        }
        let block = matches!(tx.actions.as_slice(),[a] if a.sender==Account::default() && a.service==account!("transact") && a.method==MethodNumber::from_name("startBlock") && a.rawData==to_pssz(&()));
        let (id, calls) = if block {
            ([0u8; 32], tx.actions)
        } else {
            let (id, calls, _) = transaction(&self.state, &tx, &[], head)?;
            (id, calls)
        };
        let mut working = self.state.clone();
        self.vm.meter.take();
        let mut exec = self.vm.transact(&mut working, &calls)?;
        if exec.rejected.is_none() {
            let mut events = Vec::new();
            for (service, kind, mut event) in exec.events {
                stamp_event(service, kind, &mut event)?;
                events.push(EmittedEvent {
                    blockNum: st.current.blockNum,
                    service: Account::new(service),
                    kind,
                    event,
                });
            }
            if self.current.len() + self.finished.len() + events.len() > 20_000 {
                return Err("Too many pending events".into());
            }
            check_size(&working)?;
            self.current.extend(events);
            self.state = working;
            self.block_digest = id;
        }
        Ok(trace(
            calls.into_iter().last().ok_or("Missing transaction")?,
            exec.rets.pop().unwrap_or_default(),
            exec.rejected,
        ))
    }
    // Chain::login is used by contract tests to select a query audience.
    // No identity or network session exists outside this disposable chain.
    // Only accounts actually governed by the fixture's AuthAny are eligible.
    fn test_audience(&mut self, request: &HttpRequest) -> R<Vec<u8>> {
        if request.contentType != "application/octet-stream"
            || !request.headers.is_empty()
            || self.test_audiences.len() >= 2048
        {
            return Err("Unsupported test login".into());
        }
        let signed: SignedTransaction = psio::from_pssz(&request.body).map_err(err)?;
        let tx: Transaction = psio::from_pssz(signed.transaction.bytes()).map_err(err)?;
        let [a] = tx.actions.as_slice() else {
            return Err("Expected one test login".into());
        };
        let (root, _): (String, u32) = psio::from_pssz(&a.rawData).map_err(err)?;
        if a.service != Account::from_exact(&self.app).map_err(err)?
            || a.method != MethodNumber::from_name("loginSys")
            || root != "psibase.io"
            || tx.tapos.flags != psibase::Tapos::DO_NOT_BROADCAST_FLAG
            || !tx.claims.is_empty()
            || !signed.proofs.is_empty()
            || signed.subjectiveData.is_some()
        {
            return Err("Expected local test audience".into());
        }
        let mut fork = self.state.clone();
        let auth = psibase::services::accounts::Wrapper::pack_from(account!("transact"))
            .getAuthOf(a.sender);
        let who = self.vm.transact(&mut fork, &[auth])?;
        if who.rejected.is_some() || who.rets.first() != Some(&to_pssz(&account!("auth-any"))) {
            return Err("Expected AuthAny test account".into());
        }
        let id = format!("local-test-{}", self.test_audiences.len());
        self.test_audiences.insert(format!("Bearer {id}"), a.sender);
        let body = serde_json::to_vec(&json!({"access_token":id})).map_err(err)?;
        Ok(to_pssz(&HttpReply {
            status: 200,
            body,
            contentType: "application/json".into(),
            headers: vec![],
        }))
    }

    fn http(&mut self, input: &[u8]) -> R<Vec<u8>> {
        let req: HttpRequest = psio::from_pssz(input).map_err(err)?;
        let name = req
            .host
            .strip_suffix(".psibase.io")
            .ok_or("Expected local test host")?;
        if name == "transact" && req.method == "POST" && req.target == "/login" {
            return self.test_audience(&req);
        }
        if name != self.app && !matches!(name, "tokens" | "nft" | "accounts") {
            return Err(format!("Missing query service for {name}"));
        }
        let mut user = None;
        for h in req.headers.iter().filter(|h| h.matches("Authorization")) {
            if user.is_some() || name != self.app {
                return Err("Invalid test audience".into());
            }
            user = Some(
                *self
                    .test_audiences
                    .get(&h.value.to_string())
                    .ok_or("Unknown test audience")?,
            );
        }
        if req.method == "POST"
            && req.target == "/graphql"
            && req.contentType == "application/graphql"
        {
            let (status, body) = query::serve(
                &self.vm,
                &self.state,
                name,
                user,
                "/graphql",
                req.body,
                &mut vec![],
            )?;
            return Ok(to_pssz(&HttpReply {
                status,
                body,
                contentType: "application/json".to_string(),
                headers: vec![],
            }));
        }
        let target = Account::from_exact(&format!("{name}+1")).map_err(err)?;
        let call = ServerWrapper::pack_from_to(account!("http"), target).serveSys(req, None, user);
        let mut fork = self.state.clone();
        let result = self.vm.transact(&mut fork, &[call])?;
        if let Some(reason) = result.rejected {
            return Err(format!("HTTP refused: {reason}"));
        }
        if fork.rows != self.state.rows || !result.events.is_empty() {
            return Err("HTTP changed test state".into());
        }
        let reply = psio::from_pssz::<Option<HttpReply>>(&result.rets[0])
            .map_err(err)?
            .unwrap_or(HttpReply {
                status: 404,
                ..Default::default()
            });
        Ok(to_pssz(&reply))
    }
}

fn trace(action: Action, raw_retval: Vec<u8>, reason: Option<String>) -> Vec<u8> {
    let error = reason.map(Into::into);
    to_pssz(&TransactionTrace {
        cause: error.as_ref().map(|_| 0),
        error: error.clone(),
        action_traces: vec![ActionTrace {
            action,
            raw_retval,
            inner_traces: vec![],
            total_time: psio::time::Duration::from_ticks(0),
            error,
        }],
    })
}

thread_local! {
    static IO:RefCell<Vec<u8>>=const{RefCell::new(Vec::new())};
    static STATE:RefCell<Option<TestChain>>=const{RefCell::new(None)};
    static STAGED:RefCell<[Vec<u8>;2]>=Default::default();
}

#[no_mangle]
pub extern "C" fn tester_input(size: u32) -> u32 {
    if size as usize > LIMIT {
        return 0;
    }
    IO.with(|io| {
        let mut buf = io.borrow_mut();
        buf.resize(size as usize, 0);
        buf.as_mut_ptr() as u32
    })
}

// Replies start with status 0=success, 1=error, 2=not found, 3=key + result.
fn request(op: u32, arg: u32, extra: u32, bytes: Vec<u8>) -> R<Vec<u8>> {
    if op == 0 || op == 1 {
        STAGED.with(|s| s.borrow_mut()[op as usize] = bytes);
        return Ok(vec![0]);
    }
    if op == 2 {
        let [service, query] = STAGED.take();
        let app = std::str::from_utf8(&bytes).map_err(err)?;
        STATE.set(Some(TestChain::boot(app, service, query)?));
        return Ok(vec![0]);
    }
    STATE.with(|s| {
        let mut binding = s.borrow_mut();
        let c = binding.as_mut().ok_or("No chain")?;
        let mut value = vec![0];
        match op {
            3 => c.start(arg)?,
            4 => c.finish()?,
            5 => value.extend(c.push(&bytes)?),
            6 => value.extend(to_pssz(&std::mem::take(&mut c.finished))),
            7 => value.extend(c.http(&bytes)?),
            8 => {
                let a: Action = psio::from_pssz(&bytes).map_err(err)?;
                if arg == 2
                    && extra == 1
                    && c.first
                    && a.sender == Account::default()
                    && a.service == account!("x-http")
                    && a.method == MethodNumber::from_name("startSession")
                    && a.rawData == to_pssz(&())
                {
                    // The browser has one fixed, anonymous .psibase.io session.
                    // No extra node-local packages, services, or login state.
                    value.extend(trace(a, vec![], None));
                } else {
                    return Err(format!(
                        "Unsupported tester runAction {}.{}",
                        a.service, a.method
                    ));
                }
            }
            13 => {
                // The only subjective write Chain::new performs is the startup
                // config for the synthetic local http host. Validate it rather
                // than exposing any writable database to the outer guest.
                let key = psio::to_key(&(
                    psibase::HOST_CONFIG_TABLE,
                    psibase::NATIVE_TABLE_PRIMARY_INDEX,
                ));
                if !c.first
                    || arg != psibase::DbId::NativeSession as u32
                    || extra as usize != key.len()
                    || !bytes.starts_with(&key)
                {
                    return Err("Unexpected tester session key".into());
                }
                let row: psibase::HostConfigRow =
                    psio::from_pssz(&bytes[key.len()..]).map_err(err)?;
                let config: Value = serde_json::from_str(&row.config).map_err(err)?;
                if config != json!({"host":{"hosts":["psibase.io"]}}) {
                    return Err("Unexpected tester session host".into());
                }
            }
            9..=12 => {
                if arg == psibase::DbId::NativeSubjective as u32
                    && c.first
                    && op == 10
                    && extra as usize == bytes.len()
                    && bytes
                        == psio::to_key(&(psibase::CODE_TABLE, psibase::NATIVE_TABLE_PRIMARY_INDEX))
                {
                    // Chain::new probes for node-local services. Bootstrap is
                    // already complete, so it must not load XDefault via WASI.
                    return Ok(vec![0]);
                }
                if arg > 2 {
                    return Err("Unsupported test database".into());
                }
                let prefix = bytes.get(..extra as usize).ok_or("Invalid prefix")?;
                let key = (arg, bytes.clone());
                let rows = &c.state.rows;
                let found = match op {
                    9 => rows.get_key_value(&key),
                    10 => rows.range(key..).next(),
                    11 => rows.range(..key).next_back(),
                    _ => rows
                        .range(key..)
                        .take_while(|((db, k), _)| *db == arg && k.starts_with(prefix))
                        .last(),
                };
                let Some(((db, key), v)) = found else {
                    return Ok(vec![2]);
                };
                if *db != arg || !key.starts_with(prefix) {
                    return Ok(vec![2]);
                }
                if op != 9 {
                    value[0] = 3;
                    value.extend((key.len() as u32).to_le_bytes());
                    value.extend(key);
                }
                value.extend(v);
            }
            _ => return Err("Unsupported tester operation".into()),
        }
        Ok(value)
    })
}

#[no_mangle]
pub extern "C" fn tester_call(op: u32, arg: u32, extra: u32) -> u64 {
    let reply = request(op, arg, extra, IO.take()).and_then(|r| {
        if r.len() <= LIMIT {
            Ok(r)
        } else {
            Err("Tester result too large".into())
        }
    });
    let data = reply.unwrap_or_else(|e| [&[1u8][..], e.as_bytes()].concat());
    let address = data.as_ptr() as u64;
    let size = data.len() as u64;
    IO.set(data);
    (size << 32) | address
}
