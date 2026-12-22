# FL-07 build log

## Scope and implementation

The FL-06 design specifies Study Coach, a local Node CLI that quizzes approved notes. The existing portfolio chat was a separate feature, so the coach lives in `study-coach/` and shares the installed AI SDK and Anthropic provider.

The CLI lists local files, asks for up to three IDs and explicit approval, then prepares three questions. It presents each question after the previous answer and feedback. The final review suggestion comes from the quiz plan. Notes and history stay in memory locally, with approved content and answers sent to Anthropic in live mode.

## Iterations

1. **Design mismatch found.** The repository already had a portfolio guide. Reading both pages of FL-06 showed the requested job was a study coach. I isolated the new CLI to preserve the existing application.
2. **File access needed a boundary.** Listing files alone would let a model request arbitrary paths. I changed reads to approved IDs backed by in-memory snapshots, rejected links and nested paths, capped file size, and limited reads to three per preparation turn.
3. **Citation checks needed a source.** A model can produce plausible line numbers. I added exact quote checks against notes actually read through the tool. An invalid citation stops preparation and offers retry.
4. **No API key was configured.** I added a clearly labeled offline adapter using bundled synthetic notes. This made the local file and quiz loop testable without sending data or incurring charges. The live adapter uses the Anthropic provider and structured output through the AI SDK.
5. **Capture attempt failed.** The native console capture could not find a window from this session. I replaced it with a local browser viewer that streams the actual CLI. The capture records the browser viewport continuously. The first browser launch could not reach its debugging endpoint in the sandbox, so I retried with the required execution permission.

## Evaluation and limits

The automated tests cover correct and incorrect answers, citation validation, embedded instructions as data, unauthorized IDs and traversal, the read limit, file filtering and size limits, and recovery from an unprepared session. They exercise local guards and the offline adapter. They cannot establish how a live model will respond to an adversarial note.

The raw recording uses synthetic notes and scripted learner input through the local viewer. It demonstrates the real file tools and full offline loop. A live Anthropic run remains to be verified with the user's own key and available model.

## Deferred

Web search, scheduling, official grading and persistent session storage were excluded as specified in FL-06. A desktop UI and MCP server were unnecessary for the local CLI and file tools.
