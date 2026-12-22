# Study Coach · FL-07

Local Node.js CLI for a three-question, note-grounded study session. It implements the FL-06 Study Coach design alongside the portfolio app.

## Run

From the frontend directory, install dependencies with `npm ci`. Node 22 or newer is required.

For a no-cost example using the bundled synthetic files:

```powershell
node study-coach/cli.mjs --demo
```

Select N1,N2,N3, approve, and answer each question. The offline adapter is deterministic and does not call Claude.

For the live agent, set `ANTHROPIC_API_KEY` and `ANTHROPIC_MODEL` in your local environment. Use a model available to your account. Set `STUDY_NOTES_DIR` to a dedicated folder containing only non-sensitive .md or .txt notes if desired. The default is `study-coach/study-notes`. Keep personal notes outside the repository.

```powershell
$env:ANTHROPIC_MODEL = "your-available-model-id"
# Set ANTHROPIC_API_KEY securely in your local environment before running.
node study-coach/cli.mjs
```

The CLI lists eligible files locally, asks for up to three IDs and requests approval before sending the selected notes and answers to Anthropic. Each file is limited to 20,000 characters. The model can list approved notes and read by ID at most three times per preparation turn. Notes are snapshotted in memory, and citations must match lines from a note the model read. `/notes` starts a new selection and approval. `/quit` stops the session. Failed requests offer retry with the current answer retained. The program never writes to notes or logs keys or note text to disk.

## Verification

```powershell
node --test study-coach/coach.test.mjs
```

The optional local viewer runs the real CLI with the offline adapter:

```powershell
node study-coach/run-viewer.mjs
# Open http://127.0.0.1:4177
```

The raw browser capture in `checkpoint-evidence/study-coach-raw-run.mp4` shows the viewer streaming the CLI, using synthetic notes and scripted learner input. It was recorded continuously from the browser viewport. The recording demonstrates file access and the offline loop. Live Claude access requires your own API key and has not been verified here.

To record another run, move the existing video to a safe location first. Provide paths to FFmpeg and Chrome:

```powershell
node study-coach/capture-run.mjs "C:\\path\\to\\ffmpeg.exe" "C:\\path\\to\\chrome.exe"
```

See [the build log](BUILD_LOG.md) for decisions and verification limits.
