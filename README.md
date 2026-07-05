# JavaScript Output to PDF/DOCX Converter

Execute JavaScript files and convert their output into professional PDF or DOCX documents.

## Features

- Execute `.js` files in a secure sandboxed environment
- Capture `console.log()`, return values, and generated HTML
- Convert to **PDF** (via Puppeteer or PDFKit) or **DOCX** (via docx library)
- HTML rendering preserves headings, tables, images, lists, and CSS styling
- Markdown-style headings (`#`, `##`) and pipe tables are converted to formatted elements
- Large document support (100+ pages)
- Cross-platform: Windows, Linux, macOS
- Security sandbox prevents filesystem/network access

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
