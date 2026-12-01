var GlobalResourceRegistry;
var initGlobalResourceRegistry = __esm(() => {
  "use strict";

  GlobalResourceRegistry = {
    _registeredResources: new Set(),
    register(i) {
      this._registeredResources.add(i);
    },
    unregister(i) {
      this._registeredResources.delete(i);
    },
    release() {
      this._registeredResources.forEach((i) => i.clear());
    },
    get registeredCount() {
      return this._registeredResources.size;
    },
    isRegistered(i) {
      return this._registeredResources.has(i);
    },
    reset() {
      this._registeredResources.clear();
    },
  };
});
