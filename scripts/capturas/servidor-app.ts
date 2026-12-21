// Levanta el front de Social Engine con sus datos de ejemplo (MSW) y el stub de Clerk, para sacarle
// capturas. El código corre con `node` dentro de la carpeta del front, así `vite` se resuelve desde
// sus dependencias; se le pasa por stdin para no escribir nada en ese repo.
import { type ChildProcess, spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

export type MockEstado = "completed" | "ready_for_oauth";

const STUB_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "app");
const STUB = path.join(STUB_DIR, "clerk-stub.tsx");
const READY_TIMEOUT_MS = 60_000;

const LAUNCHER = `
import { createServer } from "vite";
const server = await createServer({
  configFile: "./vite.config.ts",
  logLevel: "warn",
  resolve: {
    alias: [{ find: /^@clerk\\/react$/, replacement: process.env.CLERK_STUB }],
    dedupe: ["react", "react-dom"],
  },
  server: {
    port: Number(process.env.PORT),
    strictPort: true,
    host: "127.0.0.1",
    fs: { allow: [".", process.env.CLERK_STUB_DIR] },
  },
});
await server.listen();
`;

/** Espera a que el servidor responda 200; si se agota el tiempo, tira un error con su salida. */
async function waitForServer(url: string, child: ChildProcess, output: () => string) {
  const deadline = Date.now() + READY_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(
        `El front se cerró antes de arrancar (código ${child.exitCode}):\n${output()}`,
      );
    }
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Todavía no escucha: se reintenta abajo.
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  child.kill();
  throw new Error(`El front no respondió en ${url} después de 60 s:\n${output()}`);
}

/** Arranca el front y devuelve la función que lo apaga. */
export async function startFrontend(opts: {
  frontendDir: string;
  port: number;
  mockEstado: MockEstado;
}): Promise<() => Promise<void>> {
  const child = spawn("node", ["--input-type=module"], {
    cwd: opts.frontendDir,
    stdio: ["pipe", "pipe", "pipe"],
    env: {
      ...process.env,
      CLERK_STUB: STUB,
      CLERK_STUB_DIR: STUB_DIR,
      PORT: String(opts.port),
      // No es una clave real: el stub reemplaza a Clerk y nunca la usa.
      VITE_CLERK_PUBLISHABLE_KEY: "pk_test_capturas",
      // Vacía fuerza los datos de ejemplo aunque el front tenga un .env.local con su API.
      VITE_API_URL: "",
      VITE_PUBLICACION_HABILITADA: "true",
      VITE_MOCK_ESTADO: opts.mockEstado,
    },
  });
  let output = "";
  child.stdout?.on("data", (chunk) => {
    output += chunk;
  });
  child.stderr?.on("data", (chunk) => {
    output += chunk;
  });
  child.stdin?.end(LAUNCHER);

  await waitForServer(`http://127.0.0.1:${opts.port}/`, child, () => output);
  return async () => {
    if (child.exitCode !== null) return;
    const closed = new Promise((resolve) => child.once("exit", resolve));
    child.kill();
    await closed;
  };
}
