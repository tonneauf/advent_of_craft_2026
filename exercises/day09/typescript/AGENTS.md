# Delivery Service — working rules

## TDD cycle

Work strictly in TDD, one behavior at a time:

1. Write the test for the case you want to handle.
2. Run the tests and check the new test is red, with the right error.
3. Make it green by changing the production code.
4. Commit, small and green.

## Before touching any code

Verify the tests pass and the build works:

```bash
npm test
npx tsc --noEmit
```

Run them with Node 22 or later (`nvm use 22`): vitest does not work on
Node 13, the default in some shells.

## Commits

Every commit is small and has green tests. Follow the convention in
`docs/contributing.md`:

```
<type>(<area>): <what changed, in the present tense>
```

- `type`: `test`, `refactor`, `feat` or `fix`.
- `area`: `planner`, `ledger`, `gift`, `destination` or `courier`.
- Lower case, no full stop, 72 characters at most.

## Naming

We name things with the words of `docs/glossary.md`: `Gift`, `Destination`,
`Courier`, `Ledger`, `Ledger code`, `Tracking tag`, `Near`, `Delivery night`.

Never use `Helper`, `Manager`, `Util`, `Utils`, `Data`, `Info`, `Processor`,
`Handler`, `Impl`, `Strategy`, `Factory`. If a class needs one of these words,
it hasn't found its name yet: look in the glossary.

## Refactoring limits

- Do not clean up code in a way that turns it into a chain of `else if`.
- Never rename an existing ledger code.
