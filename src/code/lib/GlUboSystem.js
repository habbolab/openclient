var GlUboSystem;
var initGlUboSystem = __esm(() => {
  "use strict";

  initExtensions();
  initUboSystem();
  initCreateUboElementsSTD40();
  initCreateUboSyncFunctionSTD40();
  GlUboSystem = class extends UboSystem {
    static {
      __name(this, "GlUboSystem");
    }
    constructor() {
      super({ createUboElements: createUboElementsSTD40, generateUboSync: createUboSyncFunctionSTD40 });
    }
  };
  GlUboSystem.extension = { type: [ExtensionType.WebGLSystem], name: "ubo" };
});
