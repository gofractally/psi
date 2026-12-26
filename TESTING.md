# Psi test migration

This project carries all six UI suites from the [original Psi package](https://github.com/gofractally/psibase/tree/dcea9c728f779e3fd1c2b515b4c639d3470f5dba/packages/user/Psi/ui). Test names and assertion sites are retained. Fixture bytes come from the original plugin test data. See [the commands](README.md#run-the-ui-tests-without-a-node) to repeat a run.

| Suite | Cases | Assertions | Requires a DOM |
| --- | ---: | ---: | --- |
| Amounts and formatting | 9 | 61 | No |
| Model | 11 | 49 | No |
| Live queries | 6 | 45 | No |
| Charts | 10 | 62 | 7 cases |
| Markdown | 2 | 5 | Yes |
| Page | 36 | 276 | Yes |
| Total | 74 | 498 | 45 cases |

## Initial measurements

Apple M5 Max, macOS 26.3.1, Node 22.22.2. One warmup, then five trials per configuration. These are medians on one development machine, subject to load.

| Measurement | Original | Standalone |
| --- | ---: | ---: |
| 29 matched cases, fresh command through exit | 2,570 ms | 388 ms |
| 74 cases, sum of suite execution times | 818 ms | 382 ms |

The 29-case comparison includes startup and compilation. The original runs Yarn, Vitest 2.1.9 and happy-dom with a test-name filter. The new command runs Node and the SDK compiler and skips DOM cases. This measures the change in workflow, including the avoided setup.

For the full suite, the original time adds durations across Vitest workers that can run in parallel. The browser runs cases serially with the real DOM and isolated navigation. Summed durations measure test work. They do not measure end-to-end latency. The original full runner reported 1.80 s elapsed. Generating the offline page took 361 ms from command start to exit. Once open, the page ran the suite in 382 ms. Browser startup and loading are excluded. The full Rust build is separate.

The Rust contract, plugin, terminal, Wallet and network workflows need independent checks. A green browser suite does not establish their correctness. The original [plugin integration tests](https://github.com/gofractally/psibase/tree/dcea9c728f779e3fd1c2b515b4c639d3470f5dba/packages/user/Psi/client-plugin/tests), [terminal tests](https://github.com/gofractally/psibase/tree/dcea9c728f779e3fd1c2b515b4c639d3470f5dba/packages/user/Psi/cli-view/tests) and [live walk](https://github.com/gofractally/psibase/tree/dcea9c728f779e3fd1c2b515b4c639d3470f5dba/packages/user/Psi/ui/e2e) remain in the upstream workspace.
