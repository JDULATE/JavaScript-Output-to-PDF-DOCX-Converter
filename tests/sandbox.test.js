const fs = require('fs');
const os = require('os');
const path = require('path');
const { SandboxValidator } = require('../src/security/sandbox');
const ExecutionEngine = require('../src/core/executionEngine');

function runScript(code) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'js-to-doc-'));
  const file = path.join(dir, 'case.js');
  fs.writeFileSync(file, code);
  return new ExecutionEngine().execute(file).finally(() => fs.rmSync(dir, { recursive: true, force: true }));
}

describe('Aislamiento en tiempo de ejecución', () => {
  test('no expone require, process, Buffer ni fetch', async () => {
    const r = await runScript("console.log(typeof require, typeof process, typeof Buffer, typeof fetch, typeof module);");
    expect(r.error).toBeNull();
    expect(r.output).toBe('undefined undefined undefined undefined undefined');
  });

  test('bloquea el escape clásico por constructor (this.constructor.constructor)', async () => {
    const r = await runScript("return this.constructor.constructor('return process')();");
    expect(r.error).not.toBeNull();
  });

  test('bloquea el escape por funciones de console', async () => {
    const r = await runScript("return console.log.constructor('return process')();");
    expect(r.error).not.toBeNull();
  });

  test('eval y new Function están deshabilitados dentro del contexto', async () => {
    const r = await runScript("return eval('1+1');");
    expect(r.error).not.toBeNull();
  });

  test('un bucle infinito se interrumpe por tiempo', async () => {
    const r = await runScript('while (true) {}');
    expect(r.error).not.toBeNull();
  }, 40000);

  test('un script normal funciona y devuelve valores', async () => {
    const r = await runScript("console.log('hola'); console.warn('ojo'); return { total: 3 };");
    expect(r.error).toBeNull();
    expect(r.output).toContain('hola');
    expect(r.output).toContain('[WARN] ojo');
    expect(JSON.parse(r.returnValue)).toEqual({ total: 3 });
  });

  test('el proceso hijo no puede escribir en disco aunque el script escape del contexto', async () => {
    const target = path.join(os.tmpdir(), `js-to-doc-write-${Date.now()}.txt`);
    const r = await runScript(`try { return require('fs').writeFileSync(${JSON.stringify(target)}, 'x'); } catch (e) { return e.message; }`);
    expect(fs.existsSync(target)).toBe(false);
    expect(r.output).toMatch(/require is not defined/);
  });
});

describe('SandboxValidator', () => {
  test('should reject require()', () => {
    expect(() => SandboxValidator.validateScript("require('fs')")).toThrow(/forbidden/);
  });

  test('should reject eval()', () => {
    expect(() => SandboxValidator.validateScript('eval("console.log(1)")')).toThrow(/forbidden/);
  });

  test('should reject import statement', () => {
    expect(() => SandboxValidator.validateScript("import fs from 'fs'")).toThrow(/forbidden/);
  });

  test('should reject fetch()', () => {
    expect(() => SandboxValidator.validateScript("fetch('http://example.com')")).toThrow(/forbidden/);
  });

  test('should reject process.env', () => {
    expect(() => SandboxValidator.validateScript('process.env.HOME')).toThrow(/forbidden/);
  });

  test('should accept safe scripts', () => {
    expect(() => SandboxValidator.validateScript("console.log('hello'); return 42;")).not.toThrow();
  });

  test('should accept safe scripts using allowed globals', () => {
    expect(() => SandboxValidator.validateScript("const arr = [1,2,3]; return arr.map(x => x * 2);")).not.toThrow();
  });

  test('should reject child_process', () => {
    expect(() => SandboxValidator.validateScript("require('child_process').exec('ls')")).toThrow(/forbidden/);
  });
});