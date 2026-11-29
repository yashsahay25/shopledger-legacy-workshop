# ShopLedger contributor guide

## Project shape

- ShopLedger is a Node.js/Express application with a browser UI in `public/`.
- `routes/` owns HTTP request handling; reusable business logic belongs in `lib/`.
- `config.js` contains shop, tax, inventory, coupon, and export configuration.
- `data/db.json` is the application's shared JSON datastore. It is sample/runtime data, not a test fixture.

## Safe change workflow

1. Inspect the affected route, library module, and callers before editing.
2. Add a focused `node:test` regression or characterization test before changing business logic.
3. Keep a fix scoped to the reported ticket; do not mix refactoring, formatting, or dependency upgrades into it.
4. Run `npm test` and `git diff --check` before handing off a change.
5. Review `git status --short` and do not include unrelated files in a commit.

## Testing rules

- Tests live in `test/` and run with `npm test` (`node --test`).
- Build data inline in each test or clone a local fixture. Tests must not call `store.write`, invoke mutating HTTP routes against the live server, or modify `data/db.json`.
- Use `node:assert/strict` and call `lib/` functions directly where possible.
- Name tests that intentionally document a defect with `CURRENT BEHAVIOUR:` so they are distinguishable from desired-behavior regression tests.
- Do not commit mutations to `data/db.json` or `package-lock.json` unless the task explicitly requires them.

## Domain conventions

- Currency values are INR and should use two-decimal rounding consistent with `lib/pricing.js`.
- GST is selected from HSN slabs in `config.js`; invoice figures must agree with checkout totals.
- Sellable stock is physical `stock - reserved`.
- Khata balance is opening balance plus total billed minus total settled.
- Stored order dates use `DD/MM/YYYY`; browser date inputs use `YYYY-MM-DD`.
