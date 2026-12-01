var ApplicationInitHook;
var RendererInitHook;
var initApplicationInitHook = __esm(() => {
  "use strict";

  initExtensions();
  initVersion();
  ApplicationInitHook = class {
    static {
      __name(this, "ApplicationInitHook");
    }
    static init() {}
    static destroy() {}
  };
  ApplicationInitHook.extension = ExtensionType.Application;
  RendererInitHook = class {
    static {
      __name(this, "RendererInitHook");
    }
    constructor(e) {
      this._renderer = e;
    }
    init() {}
    destroy() {
      this._renderer = null;
    }
  };
  RendererInitHook.extension = {
    type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem],
    name: "initHook",
    priority: -10,
  };
});
