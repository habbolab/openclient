// patch 069-loading-screen
var ocLoading = (() => {
  const listeners = new Set();
  const stops = [];
  let text = "Starting";
  const say = (next) => {
    if (!next || next === text) return;
    text = next;
    for (const listener of listeners) listener(text);
  };
  const fileOf = (address) => {
    try {
      const parts = new URL(address, location.href).pathname.split("/").filter(Boolean);
      const gamedata = parts.indexOf("gamedata");
      if (gamedata >= 0) return parts[gamedata + 1] ?? "gamedata";
      return parts.at(-1)?.replace(/\.js$/, "") ?? "";
    } catch {
      return "";
    }
  };
  const nameOf = (message) => String(message.name || message.id).replace(/(Message)?(Event|Composer)$/, "");
  const plain = globalThis.fetch.bind(globalThis);
  globalThis.fetch = (input, init) => {
    const file = fileOf(typeof input == "string" || input instanceof URL ? String(input) : (input?.url ?? ""));
    if (file) say(`Downloading ${file}`);
    return plain(input, init);
  };
  const Socket = globalThis.WebSocket;
  globalThis.WebSocket = class extends Socket {
    constructor(...args) {
      super(...args);
      if (!listeners.size) return;
      say(`Connecting to ${new URL(String(args[0])).host}`);
      this.addEventListener("open", () => say("Connected, logging in"), { once: true });
      const oc = globalThis.oc;
      if (oc && !stops.length) {
        stops.push(oc.onAnySend((message) => say(`Sent ${nameOf(message)}`)));
        stops.push(oc.onAnyMessage((message) => say(`Received ${nameOf(message)}`)));
      }
    }
  };
  return {
    get text() {
      return text;
    },
    say,
    watch(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (!listeners.size) for (const stop of stops.splice(0)) stop();
      };
    },
  };
})();
// end patch 069-loading-screen
