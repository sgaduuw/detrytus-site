// The /try/ page: detrytus compiled to WebAssembly, booting trylobite's
// disk, with xterm.js as its console.
//
// The module (detrytus's rust/wasm, docs/wasm.md there) keeps the machine;
// this page keeps the time. Each animation frame it runs one turn: it
// tells the machine the time, runs up to a budget of steps, and writes
// what the console printed. A turn that ends idle (the machine waits for a
// key or a timer) waits for the next frame; a busy one goes again at once,
// so that a long computation runs as fast as the budget allows without
// freezing the page.
//
// The module and the disk are fetched gzipped and unpacked here with
// DecompressionStream, so they need no content encoding from the server.

"use strict";

(() => {
  const HARTS = 3; // as `detrytus run --harts 3`
  // Steps per turn adapt so that a busy turn takes about TURN_MS, leaving
  // the rest of a 60 Hz frame to the page: how many steps fit depends on
  // the reader's machine, and a step is a round of every running hart.
  const TURN_MS = 12;
  const MIN_BUDGET = 10_000;
  const MAX_BUDGET = 3_000_000;
  let budget = 200_000;
  const status = document.getElementById("try-status");
  const button = document.getElementById("try-boot");
  const holder = document.getElementById("try-terminal");

  if (!window.WebAssembly || !window.DecompressionStream || !window.Terminal) {
    status.textContent = "This browser lacks WebAssembly or DecompressionStream, or the console did not load.";
    button.disabled = true;
    return;
  }

  async function gunzipped(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: ${response.status}`);
    const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  let wasm = null; // the module's exports
  let disk = null; // the disk's bytes, kept to boot again
  let terminal = null;
  let started = 0; // performance.now() at boot
  let state = "off"; // off, running, done
  let wake = null; // a pending frame's id, "soon" for a message, or null

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  function put(bytes) {
    const at = wasm.buffer(bytes.length);
    new Uint8Array(wasm.memory.buffer, at, bytes.length).set(bytes);
  }

  function output() {
    const at = wasm.output_ptr();
    const len = wasm.output_len();
    return decoder.decode(new Uint8Array(wasm.memory.buffer, at, len));
  }

  // Busy turns follow one another through a message channel rather than
  // setTimeout(0), which browsers hold back to 4 ms once timeouts nest.
  const channel = new MessageChannel();
  channel.port1.onmessage = () => {
    if (wake !== "soon") return;
    wake = null;
    turn();
  };

  function schedule(soon) {
    if (wake !== null) return;
    if (soon) {
      wake = "soon";
      channel.port2.postMessage(0);
    } else {
      wake = requestAnimationFrame(() => { wake = null; turn(); });
    }
  }

  function turn() {
    if (state !== "running") return;
    const now = performance.now();
    const result = wasm.run(Date.now() * 1000, (now - started) * 1e6, budget);
    if (result === 0) {
      // Only a turn that used its whole budget says how fast steps go.
      const took = Math.max(performance.now() - now, 0.5);
      const next = budget * Math.min(TURN_MS / took, 2);
      budget = Math.round(Math.min(MAX_BUDGET, Math.max(MIN_BUDGET, next)));
    }
    // The console's newlines are bare; a terminal wants a carriage return too.
    const text = output();
    if (text) terminal.write(text.replace(/\r?\n/g, "\r\n"));
    if (result === 0) schedule(true);
    else if (result === 1) schedule(false);
    else finish(result === 2
      ? `The machine powered off (exit code ${wasm.exit_code()}).`
      : "The machine stopped on an error, shown above.");
  }

  function finish(message) {
    state = "done";
    status.textContent = message;
    button.textContent = "Boot again";
    button.disabled = false;
    button.hidden = false;
  }

  function type(data) {
    if (state !== "running") return;
    // Ctrl-D and Ctrl-] end a live console at a terminal; here there is
    // nothing to end, so they are dropped rather than typed.
    // Enter arrives as a carriage return; the CLI's terminal (icrnl)
    // turns that into the newline the shell reads, and so does this.
    const text = data.replace(/[\x04\x1d]/g, "").replace(/\r/g, "\n");
    if (!text) return;
    put(encoder.encode(text));
    wasm.feed();
    if (typeof wake === "number") {
      cancelAnimationFrame(wake);
      wake = null;
    }
    schedule(true);
  }

  async function boot() {
    button.disabled = true;
    try {
      if (!wasm) {
        status.textContent = "Downloading the emulator and the disk…";
        const [code, bytes] = await Promise.all([
          gunzipped("/try/detrytus.wasm.gz"),
          gunzipped("/try/disk.img.gz"),
        ]);
        disk = bytes;
        const { instance } = await WebAssembly.instantiate(code, {});
        wasm = instance.exports;
      }
      if (!terminal) {
        terminal = new Terminal({
          convertEol: false,
          cursorBlink: true,
          fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
          fontSize: 14,
          rows: 24,
          cols: 80,
        });
        terminal.open(holder);
        terminal.onData(type);
      } else {
        terminal.reset();
      }
      put(disk);
      const seed = crypto.getRandomValues(new Uint32Array(1))[0];
      if (wasm.boot(seed, HARTS) !== 0) throw new Error(output());
      wasm.resize(terminal.rows, terminal.cols);
      started = performance.now();
      state = "running";
      button.hidden = true;
      status.textContent = "Running. Click the console and type.";
      terminal.focus();
      schedule(true);
    } catch (e) {
      status.textContent = `Could not boot: ${e.message}`;
      button.disabled = false;
    }
  }

  button.addEventListener("click", boot);
})();
