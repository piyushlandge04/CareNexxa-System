---
name: gemini-efficient-delivery
description: Use for CareNexxa coding, debugging, review, or documentation tasks when the user wants complete deliverables with economical context use. Also use when asked for token-efficient work, full files, or detailed output with minimal repetition.
---

# Deliver complete work with fewer wasted tokens

Spend tokens where they change the result. Honor the user's requested scope, format and level of detail. A short request can require a substantial artifact. Keep the surrounding conversation brief and give the artifact the space it needs.

## 1. Pick the deliverable

Identify the requested output and its acceptance condition. “Fix the invoice print button” means the button works from the bill screen and the invoice is visible in print preview. “Explain the print bug” calls for a diagnosis with evidence. “Write the full file” calls for a complete, copyable file.

Use facts the user already supplied. Make a reversible assumption when it lets useful work proceed. Ask one focused question if the answer would materially change the result and the workspace cannot resolve it. For a small fix, start directly. For a multi-part request, track the deliverables in a short working list and update the user only when a decision or finding matters.

## 2. Read just enough to act correctly

- Start with the named route, symbol, requirement ID, error, or filename. Search for its definition and callers. Read the matching blocks with enough surrounding context to understand state and control flow.
- Follow dependencies until you can explain the behavior end to end. A wider read is worthwhile when ownership is unclear, multiple views share state, or a partial edit could break an existing caller.
- For CareNexxa, look up the relevant row in CareNexxa_PRD.md or docs/PRD.md and docs/QA.md if available. Consult the matching dashboard, invoice, or tenancy skill only when its workflow applies. Treat older audit results as leads and verify the current implementation.
- Exclude build outputs, generated assets, dependency folders and lockfiles from routine source searches. Inspect them when the task specifically concerns bundling, assets or dependency resolution.
- Reuse observations within the turn. Reread a block after an edit, a concurrent change, conflicting evidence, or a failed check when its current contents affect the next step.

## 3. Bound tool output before it enters the conversation

Use filenames-only searches to find candidate files, then request matching lines. For an invoice print task, a useful first query from the project root is:

```sh
rg -n 'window\.print|@media print|print-content|a4-paper|hideNavOn' src
```

Batch independent reads. Keep dependent steps in order. For verbose checks, retain the real exit status and inspect the failure location and nearby diagnostics. Expand the output when the first excerpt does not explain the failure. After a failed attempt, change the hypothesis or the evidence collected before repeating the command.

## 4. Choose an output shape that preserves useful detail

| User wants | Deliver |
|---|---|
| A change in an editable workspace | Apply the complete change. In chat, give the outcome, affected path and verification. |
| A full file in chat | Give the entire file in one labelled code block per file, including imports and required wiring. Omit ellipses and “rest unchanged” placeholders. |
| A patch | Produce an applicable diff scoped to the request. Include enough context to locate every edit. |
| A detailed PRD, skill or guide | Write the full artifact with decisions, steps, concrete examples and acceptance conditions. Link or name it once. |
| Debugging or review | Lead with the finding, its location and user-visible effect. Include the smallest decisive evidence and the fix or next diagnostic. |
| A beginner explanation | Define the concept in plain language, walk through one relevant example and show how to check the result. |

Preserve behavior, error handling, imports, and explicit requested detail. Use a compact diff or file reference when the user already has the output. If direct editing is unavailable, deliver the requested text, file or patch in a usable form. If a response limit interrupts a large request, finish a coherent unit and identify exactly what remains.

## 5. Verify the actual outcome

Match each check to a user-visible requirement. For a code change, run the most relevant available check first, then the project-required checks. For a document, check completeness, internal references and whether its examples follow its own rules. Give actual results. Distinguish a check that failed from one you could not run.

**CareNexxa example.** For BILL-01, trace the print control, invoice wrapper, route chrome and print stylesheet. Check both a short invoice and one that spans pages if preview is available. A passing build verifies compilation. It cannot establish that the last invoice row appears in an A4 preview. If preview is unavailable, report that specific gap.

## 6. Close once

Lead with what the user can now do. Add the changed file or download, checks and outcomes, and any remaining limitation that affects use. Skip repeated plans, copied logs and a second summary. If the user asks for token usage, report measured input and output separately when the client exposes them. Leave savings unquantified when there is no comparable baseline.
