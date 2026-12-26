# Psi

[Psi](https://github.com/gofractally/psi) is a standalone PsiSDK project for the network token issuer. It includes the contract, query service, Home app, Wallet integration and terminal view. Build it from this repository with the matching PsiDE SDK. The build needs no Psibase checkout, running chain or package manager.

## Run this checkout’s tests

In a version of PsiDE with the **Tests** view, choose **Open from GitHub** and enter **gofractally/psi**. On Mac, choose **Clone with Git**. From the editor, open **Tests**, select this checkout under **Workspace** and choose **Run all**. Choose **Discover** to run an individual suite or case. PsiDE reads [the test manifest](tests/pside.json) and the tests from this checkout. No example bundle or deployment is required.

The 74 cases exercise the UI with a simulated plugin. The sandbox records focus requests when WebKit prevents the frame from receiving focus.

## Build in PsiDE

1. Choose **Open from GitHub**, enter `gofractally/psi` and choose `main`. You can also open a local clone.
2. Choose **Build**. PsiDE reads `pside.lock` and compiles the TypeScript app and seven Rust units. The release contains the source so a clean rebuild can verify every file.
3. To use a network where the issuer is installed, open **Local Home → psi**. In **Auctions**, check the closing time. Open **Supply** and **Budget** for the current figures. **Yours** shows funds held by the issuer. Wallet shows your account balance.

The issuer uses the reserved network account `@psi`. Genesis already owns this account on standard development networks. **Run in Home** protects accounts it did not create. Use the network package below when installing the issuer. A local web preview alone cannot run the service or sign transactions.

## Build from the command line

Set `APP` to the absolute path of your matching PsiDE.app. From a clean clone, use new output paths outside the working tree.

```sh
R="$APP/Contents/Resources"
SDK="$R/lib/PsiDE"
NODE="$R/runtime/node"
"$NODE" tools/prepare-ui.mjs "$SDK" --check
"$NODE" "$SDK/pside.mjs" build . --clean --out ../psi-release
"$NODE" "$SDK/pside.mjs" verify ../psi-release --report json
```

## Run the UI tests without a node

Use the same environment variables as above. The first command runs the 29 cases that require no DOM. The second creates a single offline HTML file with the six original UI suites and all 74 cases. Open the file in a browser, then choose **Run again** to repeat the measurements. The output path must be new.

```sh
"$NODE" tools/test-web.mjs "$SDK"
"$NODE" tools/test-web.mjs "$SDK" --html ../psi-tests.html --warmup 1 --repeat 5
```

The test bundle uses the SDK’s TypeScript compiler, local data fixtures and a small assertion runner. It includes the application modules under test and a simulated plugin. It neither connects to a network nor sends transactions. Browser tests cover amounts, live queries, the model, charts, Markdown and the page. Each test uses an isolated in-memory URL and history with the browser DOM, preserving the user’s Back stack on repeated runs. The chart position fixture fixes the tooltip height at zero to match the original simulated DOM.

Time the compiler separately from execution. The page lists per-suite runtimes and assertion counts for each repetition. Compare runs on the same hardware and browser, using the same test names and inputs. The original Rust integration tests, real Wallet transactions and full-node workflows require a separate environment. These suites are independent of PsiDE’s selector-based **Test UI** button.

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

Run `tools/prepare-ui.mjs` without `--check` to regenerate the web bindings and copies of the terms. The Rust projection includes the two terms as string constants and prepared Wallet and terminal queries. Refresh the corresponding Rust sources if the terms or schemas change. See `rust/SOURCES.json` for the source revision and adaptations. The original integration tests rely on the Psibase workspace and its test network.

PowerPlay is a [separate project](https://github.com/gofractally/powerplay). It pays from its own funded balance. Installing Psi alone does not create a reward pool.

Derived from [Psibase](https://github.com/gofractally/psibase/tree/dcea9c728f779e3fd1c2b515b4c639d3470f5dba/packages/user/Psi). See [LICENSE](LICENSE).

## Psibase workspace

This repository also supplies `packages/user/Psi` in Psibase. That package pins this checkout at `app/` and links the original workspace paths to their sources here. Commit app changes here first, then advance the Psibase pin.

[Workspace documentation](platform/README.md) uses paths relative to the Psibase package. Run workspace builds there with its Cargo, Yarn and PSIO dependencies. For the UI, prepare the page queries as part of the workspace build and run `yarn build` and `yarn test` in `packages/user/Psi/ui`. Files under `platform/` cover workspace adapters, tests and assets. TypeScript files specific to that environment use `.ts.in` or `.tsx.in` so PsiDE checks the standalone project separately. The workspace links expose their original TypeScript extensions.

The ledger, client logic, views and query sources are shared. The workspace uses PSIO macros for terminal and wallet queries and reads the terms directly from disk. PsiDE carries prepared Rust modules and embedded terms for the isolated compiler. Update both forms when changing queries or terms. The platform tests include the native client fixtures and the browser walk.
