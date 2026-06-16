import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const electronBinary = require('electron') as string;
const smokeScript = fileURLToPath(new URL('./electronBridgeSmoke.cjs', import.meta.url));

function runElectronSmoke() {
  return new Promise<{ code: number | null; output: string }>((resolve, reject) => {
    const child = spawn(electronBinary, [smokeScript], {
      env: { ...process.env, ELECTRON_ENABLE_LOGGING: '1' },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    let output = '';
    child.stdout.on('data', (chunk) => {
      output += String(chunk);
    });
    child.stderr.on('data', (chunk) => {
      output += String(chunk);
    });
    child.on('error', reject);
    child.on('close', (code) => {
      resolve({ code, output });
    });
  });
}

describe('electron preload bridge smoke test', () => {
  it('exposes the lopsta bridge from the real sandboxed preload', { timeout: 30000 }, async () => {
    const result = await runElectronSmoke();

    expect(result.output).not.toContain('Preload failed');
    expect(result.output).not.toContain('Electron bridge incomplete');
    expect(result.code, result.output).toBe(0);
  });
});
