# Native Psi contract reference

This maintainer check uses the native Psibase test host to cross-check the SDK test chain. It runs on a disposable local database. It needs no running Psibase node, network address, account or private key. Only run trusted test modules with this host, which provides the native tester ABI and WASI filesystem access.

Run from the Psi project root with Node 22. Set `KIT` to the installed SDK root containing `psidk`, `ide/` and the matching units profile. Supply the pinned Psibase package directory containing `index.json`, a matching `psitest-rs`, and the two complete release directories emitted by `psidk build` for Tokens and Psi. Set `PSI_SOURCE` to the same clean Psi checkout used to build the release. Set `MODULES` and `RESULTS` outside that checkout. Each output directory must be new.

```sh
node --stack-size=12288 tools/native-test/compile-tests.mjs "$KIT" "$PSI_SOURCE" "$MODULES"
node tools/native-test/native-psi-test.mjs "$KIT" "$PSITEST" "$PACKAGES" "$TOKENS_RELEASE" "$PSI_RELEASE" "$MODULES" "$RESULTS"
```

The runner calls the kit’s `psidk verify` to rebuild both releases. It checks each bundle against its in-memory file tree and imports [the network packager](../package.mjs) to generate the exact Psi archive used by operators. It stages the registry under the new results directory, retaining the original supporting packages. The SDK Files Wasm computes the package handles. The runner checks the package file digests, then reopens the generated packages to verify the four service Wasms, their schemas, the Psi listing and profile, and the `listIfReady` actions for both install and boot.

The Tokens package retains the pinned auxiliary terms service, site and initial setup. Its main and query services are the SDK release files. Psi gets the SDK site, client plugin, terminal view and App Store data. On Psibase `becb3265e6d1c9854b3ae8d80a005c6088356b3d`, the test boot planner requires a direct VirtualServer dependency on TransactService. The runner adds that already-transitive edge to the disposable package metadata when absent. Its service code stays intact.

The host lists each suite before running it with one test thread and requires every named case to pass. Inspect `report.json`, `psi-core-tests.log` and `psi-tests.log` under the results directory. Passing the core module covers five unit tests. The service module includes one ordinary unit test and fourteen chain scenarios, including the native HTTP and App Store checks. Add `--stage-only` before the first argument to inspect the packaged inputs without running either test module.
