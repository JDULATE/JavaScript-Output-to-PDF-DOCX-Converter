const FormatDetector = require('../src/core/formatDetector');

describe('FormatDetector', () => {
  test('should detect plain text', () => {
    const output = { consoleOutput: ['hello', 'world'], output: 'hello\nworld' };
    expect(FormatDetector.detect(output)).toBe(FormatDetector.PLAIN_TEXT);
  });

  test('should detect HTML', () => {
    const output = {
      consoleOutput: [],
      output: '<!DOCTYPE html><html><body><h1>Test</h1></body></html>',
      html: '<!DOCTYPE html><html><body><h1>Test</h1></body></html>',
    };
    expect(FormatDetector.detect(output)).toBe(FormatDetector.HTML);
  });

  test('should detect mixed (html + console)', () => {
    const output = {
      consoleOutput: ['starting...'],
      output: 'starting...\n<!DOCTYPE html><html><body><p>hi</p></body></html>',
      html: '<!DOCTYPE html><html><body><p>hi</p></body></html>',
    };
    expect(FormatDetector.detect(output)).toBe(FormatDetector.MIXED);
  });

  test('should detect mixed (html + return value)', () => {
    const output = {
      consoleOutput: [],
      returnValue: { status: 'ok' },
      output: '<!DOCTYPE html><html><body><p>hi</p></body></html>{"status":"ok"}',
      html: '<!DOCTYPE html><html><body><p>hi</p></body></html>',
    };
    expect(FormatDetector.detect(output)).toBe(FormatDetector.MIXED);
  });

  test('should handle empty output', () => {
    const output = {};
    expect(FormatDetector.detect(output)).toBe(FormatDetector.PLAIN_TEXT);
  });

  test('should handle null output', () => {
    expect(FormatDetector.detect(null)).toBe(FormatDetector.PLAIN_TEXT);
  });
});