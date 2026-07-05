const path = require('path');
const fs = require('fs');
const { testDir } = require('./helpers');
const { PdfEngine } = require('../src/engines/pdfEngine');
const { DocxEngine } = require('../src/engines/docxEngine');

describe('PdfEngine', () => {
  const sampleOutput = {
    consoleOutput: ['Hello', 'World'],
    output: '# Heading\n\nThis is a paragraph.\n\n| Name | Age |\n|------|-----|\n| Alice | 30 |',
    html: null,
    returnValue: { status: 'ok' },
  };

  test('should generate PDF from plain text', async () => {
    const destPath = path.join(testDir, 'plain.pdf');
    const engine = new PdfEngine(sampleOutput);
    const result = await engine.generate(destPath);

    expect(result).toBe(destPath);
    expect(fs.existsSync(destPath)).toBe(true);
    expect(fs.statSync(destPath).size).toBeGreaterThan(1000);
  }, 30000);

  test('should detect table line correctly', () => {
    const engine = new PdfEngine(sampleOutput);
    expect(engine.isTableLine('| Name | Age |')).toBe(true);
    expect(engine.isTableLine('not a table')).toBe(false);
    expect(engine.isTableLine('')).toBe(false);
  });
});

describe('DocxEngine', () => {
  const sampleOutput = {
    consoleOutput: ['Hello', 'World'],
    output: '# Heading\n\nThis is a paragraph.\n\n| Name | Age |\n|------|-----|\n| Alice | 30 |',
    html: null,
    returnValue: { status: 'ok' },
  };

  test('should generate DOCX from plain text', async () => {
    const destPath = path.join(testDir, 'plain.docx');
    const engine = new DocxEngine(sampleOutput);
    const result = await engine.generate(destPath);

    expect(result).toBe(destPath);
    expect(fs.existsSync(destPath)).toBe(true);
    expect(fs.statSync(destPath).size).toBeGreaterThan(500);
  }, 30000);
});