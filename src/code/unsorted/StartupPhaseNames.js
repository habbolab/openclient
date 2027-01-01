var StartupPhaseNames = new Set([
  "SessionStart",
  "Authenticated",
  "EnterRoom",
  "Toolbar",
  "Navigator",
  "Catalog",
  "Inventory",
  "Friends",
  "Help",
  "CoreReady",
  "Loading",
  "Connection",
  "HotelView",
]);
var LogLevelByEvent = new Map([
  ["app_ready", "info"],
  ["connection_open", "info"],
  ["connection_closed", "info"],
  ["connection_failed", "warn"],
  ["handshake_failed", "warn"],
  ["asset_load_failed", "warn"],
  ["core_error", "error"],
]);
function getTimestamp() {
  return Math.max(0, Math.min(2147483647, getTimer()));
}
__name(getTimestamp, "getTimestamp");
