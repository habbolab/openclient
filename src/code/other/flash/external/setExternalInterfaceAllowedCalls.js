var externalInterfaceAllowedCalls = new Set();
var externalInterfaceRegisteredCallbacks = new Set();
function setExternalInterfaceAllowedCalls(i) {
  externalInterfaceAllowedCalls = new Set(i);
}
__name(setExternalInterfaceAllowedCalls, "setExternalInterfaceAllowedCalls");
