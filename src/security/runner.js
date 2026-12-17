'use strict';
// Proceso hijo: ejecuta un script no confiable dentro de un contexto `vm` vacío.
// Se lanza con `node --permission` (sin escritura de archivos, sin child_process,
// sin workers) y solo con lectura del propio script. Ver src/core/executionEngine.js.
const vm = require('node:vm');
const fs = require('node:fs');

const scriptPath = process.argv[2];
const timeoutMs = Number(process.argv[3]) || 30000;
const source = fs.readFileSync(scriptPath, 'utf-8');

// Todo el código "invitado" corre dentro del contexto: console y el resultado se
// construyen allí y solo salen como una cadena JSON (un primitivo), así ningún
// objeto/función del proceso anfitrión queda al alcance del script.
const wrapper = `(function () {
  const out = [];
  const fmt = (a) => {
    if (typeof a === 'object' && a !== null) {
      try { return JSON.stringify(a, null, 2); } catch (e) { return String(a); }
    }
    return String(a);
  };
  const consoleShim = {
    log: (...a) => { out.push(a.map(fmt).join(' ')); },
    warn: (...a) => { out.push('[WARN] ' + a.map(String).join(' ')); },
    error: (...a) => { out.push('[ERROR] ' + a.map(String).join(' ')); },
    info: (...a) => { out.push('[INFO] ' + a.map(String).join(' ')); },
    table: (d) => { out.push(JSON.stringify(d, null, 2)); },
  };
  try {
    const result = (function (console) {
${source}
    })(consoleShim);
    let returnValue = null;
    if (result !== undefined && result !== null) {
      returnValue = typeof result === 'object' ? JSON.stringify(result, null, 2) : String(result);
    }
    return JSON.stringify({ consoleOutput: out, returnValue: returnValue, error: null });
  } catch (e) {
    return JSON.stringify({
      consoleOutput: out,
      returnValue: null,
      error: { message: String(e && e.message), stack: String(e && e.stack) },
    });
  }
})()`;

const context = vm.createContext(Object.create(null), {
  codeGeneration: { strings: false, wasm: false },
});

let payload;
try {
  payload = vm.runInContext(wrapper, context, { timeout: timeoutMs, filename: scriptPath });
} catch (e) {
  payload = JSON.stringify({
    consoleOutput: [],
    returnValue: null,
    error: { message: String(e && e.message), stack: String(e && e.stack) },
  });
}
process.stdout.write(payload);
