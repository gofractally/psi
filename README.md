# Psi

[Psi](https://github.com/gofractally/psi) is a standalone PsiSDK project for the network token issuer. It includes the contract, query service, Home app, Wallet integration and terminal view. Build it from this repository with the matching PsiDE SDK. The build needs no Psibase checkout, running chain or package manager.

## Run this checkout’s tests

Open the `gofractally/psi` checkout in PsiDE and choose **Tests** → **Run all**. From the same folder, run `psidk test .` or list cases with `psidk test . --list`. Both runners use [tests/suite.json](tests/suite.json) and the sources in this checkout. No deployment is required.

**Run all** runs 94 cases on a full checkout. Install the current [PsiSDK preview](https://github.com/gofractally/psisdk/releases/tag/v0.3.0-preview) with the units profile and a supported browser. The first run compiles the service, query, clients, chain and test modules from source. Discovery lists cases without doing a release build.

| Suite | Cases | What runs |
| --- | ---: | --- |
| Rust · psi-core | 5 | Calendar boundaries, rounding, maturities, rollover and terms |
| Rust · psi | 15 | One name check and 14 isolated chain scenarios with the real Tokens Wasm, freshly compiled issuer and query service |
| UI | 74 | Six browser suites with a simulated plugin, including focus behavior on WebKit |

Use `psidk test . --suite "Rust · psi"` for just the service cases. Each chain starts from the SDK fixture with a new ledger. Tests exercise deposits, allocations, bond transfers, redemption, reserve and budget accounting, event replay and queries. Test identities use the sandbox's AuthAny accounts. No wallet, keys or live balances are involved.

The SDK package test checks the generated site, clients, deployment map, listing and query route. The optional [native reference run](tools/native-test/README.md) installs the built Psi and Tokens services with the full Files and App Store packages to check HTTP delivery and listing actions too.

## Build in PsiDE

1. Choose **Open from GitHub**, enter `gofractally/psi` and choose `main`. You can also open a local clone.
2. Choose **Build**. PsiDE reads `pside.lock` and compiles the TypeScript app and seven Rust units. The release contains the source so a clean rebuild can verify every file.
3. To use a network where the issuer is installed, open **Local Home → psi**. In **Auctions**, check the closing time. Open **Supply** and **Budget** for the current figures. **Yours** shows funds held by the issuer. Wallet shows your account balance.

The issuer uses the reserved network account `@psi`. Genesis already owns this account on standard development networks. **Run in Home** protects accounts it did not create. Use the network package below when installing the issuer. A local web preview alone cannot run the service or sign transactions.

## Build from the command line

Install the [PsiSDK](https://github.com/gofractally/psisdk) matching [pside.lock](pside.lock) and put `psidk` on your PATH. From this directory, choose a fresh output path outside the checkout.

```sh
psidk deps check .
psidk test .
psidk build . --profile release --out ../psi-release
psidk verify ../psi-release --report json
```

## Run the UI tests without a node

For the optional offline helpers, set `NODE` to your Node 22 executable and `SDK` to the matching SDK’s `ide/` directory. The first command runs the 29 cases that require no DOM. The second creates a single offline HTML file with the six original UI suites and all 74 cases. Open the file in a browser, then choose **Run again** to repeat the measurements. The output path must be new.

```sh
"$NODE" tools/test-web.mjs "$SDK"
"$NODE" tools/test-web.mjs "$SDK" --html ../psi-tests.html --warmup 1 --repeat 5
```

The test bundle uses the SDK’s TypeScript compiler, local data fixtures and a small assertion runner. It includes the application modules under test and a simulated plugin. It neither connects to a network nor sends transactions. Browser tests cover amounts, live queries, the model, charts, Markdown and the page. Each test uses an isolated in-memory URL and history with the browser DOM, preserving the user’s Back stack on repeated runs. The chart position fixture fixes the tooltip height at zero to match the original simulated DOM.

Time the compiler separately from execution. The page lists per-suite runtimes and assertion counts for each repetition. Compare runs on the same hardware and browser, using the same test names and inputs. For the Rust tests use **Run all** or `psidk test .`. The UI-only helper does not exercise real Wallet transactions. These suites are independent of PsiDE’s selector-based **Test UI** button.

## Prepare a development network package

```sh
"$NODE" tools/package.mjs "$SDK" ../psi-release ../Psi.psi
```

The packager verifies the source and all release files again. It writes a Psibase network package for an operator to review. It cannot connect to a chain. The installation scripts only register the Home listing. The package does not start the issuer, set a budget, move funds or enable mining.

Use a disposable Psibase 0.29.0 network for installation tests. The operator needs to provide fuel for the issuer, check for the original Genesis terms page and migrate that page before installing a Files-backed site. Preserve custom terms and existing issuer state. The issuer's `start` action sets the token and calendar once. A test calendar may close pools every ten minutes. If Genesis issued the full supply, payouts need funded reserves. Configure the BTC pool only on a network with the appropriate asset.

## Project map

| Source | Purpose |
| --- | --- |
| `rust/psi`, `rust/psi-core` | Issuer rules, pool closings, claims and budget |
| `rust/r-psi`, `rust/tokens-terms` | Queries, site and token terms served by `@psi+1` |
| `rust/psi-client-api`, `rust/psi-client-plugin` | Live queries and calls to the Wallet client |
| `rust/psi-cli-view` | Terminal interface |
| `ui`, `site` | Home interface, prepared queries and content policy |
| `terms`, `appstore` | Issuer documents and App Store listing |

Run `tools/prepare-ui.mjs` without `--check` to regenerate the web bindings and copies of the terms. The Rust projection includes the two terms as string constants and prepared Wallet and terminal queries. Refresh the corresponding Rust sources if the terms or schemas change. See `rust/SOURCES.json` for the source revision and adaptations.

PowerPlay is a [separate project](https://github.com/gofractally/powerplay). It pays from its own funded balance. Installing Psi alone does not create a reward pool.

Derived from [Psibase](https://github.com/gofractally/psibase/tree/dcea9c728f779e3fd1c2b515b4c639d3470f5dba/packages/user/Psi). See [LICENSE](LICENSE).
