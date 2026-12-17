# JavaScript Output to PDF/DOCX Converter

Execute JavaScript files and convert their output into professional PDF or DOCX documents.

## Features

- Execute `.js` files isolated in a child process (Node permission model + empty `vm` context)
- Capture `console.log()`, return values, and generated HTML
- Convert to **PDF** (via Puppeteer or PDFKit) or **DOCX** (via docx library)
- HTML rendering preserves headings, tables, images, lists, and CSS styling
- Markdown-style headings (`#`, `##`) and pipe tables are converted to formatted elements
- Large document support (100+ pages)
- Cross-platform: Windows, Linux, macOS
- The script cannot read or write files, spawn processes or use workers. HTML is rendered by Chromium with JavaScript and network disabled

## Installation

```bash
git clone https://github.com/JDULATE/JavaScript-Output-to-PDF-DOCX-Converter
cd JavaScript-Output-to-PDF-DOCX-Converter
npm install
```

## Usage

```bash
node src/cli/index.js <input.js> [options]
```

### Options

| Flag | Alias | Description | Default |
|------|-------|-------------|---------|
| `--format` | `-f` | Output format: `pdf` or `docx` | `pdf` |
| `--output` | `-o` | Output directory | current dir |
| `--verbose` | `-v` | Detailed logging | `false` |
| `--help` | `-h` | Show help | |
| `--version` | `-V` | Show version | |

### Examples

```bash
# Convert script output to PDF
node src/cli/index.js examples/report.js -f pdf -o ./output

# Convert to DOCX
node src/cli/index.js examples/report.js -f docx -o ./output

# HTML report to PDF (uses Puppeteer)
node src/cli/index.js examples/htmlReport.js -f pdf -o ./output

# Large document (100+ pages)
node src/cli/index.js examples/largeDocument.js -f pdf -o ./output
```

## Architecture

```
src/
├── cli/index.js          # CLI entry point
├── index.js              # Core orchestration
├── core/
│   ├── fileSelector.js   # File validation & selection
│   ├── executionEngine.js # Sandboxed JS execution
│   ├── outputCapture.js   # Output routing
│   └── formatDetector.js  # Format detection (plain/HTML/mixed)
├── engines/
│   ├── pdfEngine.js       # PDF generation (Puppeteer/PDFKit)
│   └── docxEngine.js      # DOCX generation (docx library)
├── security/
│   └── sandbox.js         # VM sandbox & validation
└── utils/
    └── logger.js          # Winston logging
```

## Security

Scripts execute inside a `vm2` sandbox which:
- Blocks `require()`, `import`, `eval()`, `fetch()`
- Prevents filesystem and network access
- Enforces 30-second timeout
- Validates scripts for forbidden patterns before execution

## Running Tests

```bash
npm test
```

## Examples

- `examples/report.js` - Employee report with tables and headings
- `examples/htmlReport.js` - HTML document with CSS styling
- `examples/largeDocument.js` - Multi-chapter document (100+ pages)

## License

MIT

## Security model

Scripts run in a child process started with `node --permission` (read access only to the script itself, no file writes, no child processes, no workers) and inside an empty `vm` context with `eval`/`new Function` disabled. `console` and the result are built *inside* that context and leave it only as a JSON string, so no host object is reachable from the script. A 30 s timeout and a 256 MB heap limit apply. The static filter in `src/security/sandbox.js` is only an early warning, not the isolation.

Limits: Node's permission model cannot restrict network access yet. If you convert scripts from untrusted sources, run the tool inside a container without network. The Chromium sandbox stays enabled; set `JS_TO_DOC_NO_SANDBOX=1` only when running as root (e.g. in Docker). Requires Node 22.13 or later. `vm2` was removed (discontinued, with known sandbox escapes).
