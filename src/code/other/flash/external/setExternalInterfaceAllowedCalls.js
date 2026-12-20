var externalInterfaceAllowedCalls = new Set();
var externalInterfaceRegisteredCallbacks = new Set();
function setExternalInterfaceAllowedCalls(calls) {
  externalInterfaceAllowedCalls = new Set(calls);
}
__name(setExternalInterfaceAllowedCalls, "setExternalInterfaceAllowedCalls");
