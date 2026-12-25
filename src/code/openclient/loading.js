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
  ocFetch.add("progress", (input, init, next) => {
    const file = fileOf(typeof input == "string" || input instanceof URL ? String(input) : (input?.url ?? ""));
    if (file) say(`Downloading ${file}`);
    return next(input, init);
  });
  const hostOf = (address) => {
    try {
      return new URL(String(address), location.href).host;
    } catch {
      return "";
    }
  };
  const Socket = globalThis.WebSocket;
  globalThis.WebSocket = class extends Socket {
    constructor(...args) {
      const host = hostOf(args[0]);
      super(...args);
      if (!listeners.size) return;
      say(host ? `Connecting to ${host}` : "Connecting");
      this.addEventListener("open", () => say("Connected, logging in"), { once: true });
      if (!stops.length && typeof ocExtensions != "undefined" && ocExtensions?.names)
        stops.push(
          ocExtensions.names((way, name) =>
            say(`${way == "out" ? "Sent" : "Received"} ${name.replace(/(Message)?(Event|Composer)$/, "")}`),
          ),
        );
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
