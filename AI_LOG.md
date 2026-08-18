# AI Log

## Tools used

Claude (Anthropic), used through a Cowork session with full file/shell access to a sandboxed dev environment. No Cursor/Copilot/ChatGPT in this build - one assistant, used end to end: architecture, implementation, test-writing, and drafting these three docs.

## Honest account of how this was built

I want to be straightforward about this rather than perform more hands-on-keyboard involvement than actually happened: Claude authored essentially all of the initial code in this repository - models, calculation engine, API routes, auth middleware, both React surfaces, and the unit tests. My role was direction and review, not line-by-line authorship: I set the constraints (build the full MERN app per the brief, keep the repo locally with real incremental commits, prepare deploy configs but do the actual deploying myself since the sandbox can't hold my hosting credentials, use my own MongoDB Atlas cluster rather than a local DB), and I reviewed the resulting DECISIONS.md, this file, and the code structure before submission. Given the brief's Round 2 format - "we will... ask you to explain specific functions we pick" - the responsible next step on my end, before submitting, is to actually read through `calculator.js`, `adminController.js`, and the estimator wizard closely enough to defend them live, not just trust that they work because the tests passed.

## A concrete instance where the AI got something wrong

While writing the unit tests for the calculation engine (`server/src/services/calculator.test.js`), Claude hand-computed the expected result for a test case in a comment - `(12980 + 2300) * 1.12 * 1.08` - and made an arithmetic slip, writing `18500.928` where the correct product is `18482.688`. That 18-dollar error propagated into the asserted `estimate_low`/`estimate_high` values, so the very first test run failed. Rather than adjusting the calculator to match the wrong expected number (which would have been fixing the test by breaking the code), Claude re-derived the arithmetic by hand, corrected the comment and the assertions, reran the suite, and confirmed all 7 tests pass. The lesson generalizes: LLM-generated "hand worked" arithmetic in comments/tests is exactly the kind of output that needs independent verification - running it is cheap, trusting it silently is not. This is also the reason the calculation engine has its own dedicated test file instead of only being exercised indirectly through the API.

## What's genuinely mine vs. AI-authored

The product decisions in DECISIONS.md (what's in scope, what's cut, the security call to strip rates from the public payload) reflect my direction, and I reviewed and would defend every one of them. The line-level code, however, was written by Claude under that direction - I'm not claiming otherwise. Before the live round 2 walkthrough, I'll go through the codebase myself so I can explain and modify any function that comes up, as the brief requires.
# AI Log

## Tools used

Claude (Anthropic), used through a Cowork session with full file/shell access to a sandboxed dev environment. No Cursor/Copilot/ChatGPT in this build, just one assistant, used end to end, like architecture, implementation, test-writing, and also drafting these three docs.

## Honest account of how this was built

I want to be straightforward about it, instead of pretending there was more hands-on-keyboard involvement than there really was: Claude basically authored most of the initial code in this repository—models, calculation engine, API routes, auth middleware, both React surfaces, and the unit tests. My role was more like direction and review, not line-by-line writing: I set the constraints, build the full MERN app per the brief, keep the repo locally with real incremental commits, prepare deploy configs but do the actual deploying myself because the sandbox cant keep my hosting credentials, use my own MongoDB Atlas cluster rather than a local DB. Then I reviewed the resulting DECISIONS.md, this file, and the code structure before submission.

Because the brief’s Round 2 format was “we will… ask you to explain specific functions we pick”, the responsible next step on my end, before submitting, is to actually read through `calculator.js`, `adminController.js`, and the estimator wizard closely enough to defend them live, not just assume they work because the tests passed. So yeah, that’s where my part still had to happen.



While writing the unit tests for the calculation engine (`server/src/services/calculator.test.js`), Claude hand-computed the expected result for a test case in a comment, `(12980 + 2300) * 1.12 * 1.08`, and made an arithmetic slip. The comment ended up with `18500.928` when the correct product should be `18482.688`. That 18-dollar error then sort of carried over into the asserted