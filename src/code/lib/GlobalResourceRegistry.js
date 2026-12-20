var GlobalResourceRegistry;
var initGlobalResourceRegistry = __esm(() => {
  "use strict";

  GlobalResourceRegistry = {
    _registeredResources: new Set(),
    register(resource) {
      this._registeredResources.add(resource);
    },
    unregister(resource) {
      this._registeredResources.delete(resource);
    },
    release() {
      this._registeredResources.forEach((resource) => resource.clear());
    },
    get registeredCount() {
      return this._registeredResources.size;
    },
    isRegistered(resource) {
      return this._registeredResources.has(resource);
    },
    reset() {
      this._registeredResources.clear();
    },
  };
});
