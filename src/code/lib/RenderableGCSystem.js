var RenderableGCSystem;
var RenderableGCSystemExport;
var initRenderableGCSystem = __esm(() => {
  "use strict";

  initExtensions();
  initDeprecation();
  RenderableGCSystem = class RenderableGCSystem {
    static {
      __name(this, "_RenderableGCSystem");
    }
    constructor(renderer) {
      this._renderer = renderer;
    }
    init(e) {
      e = { ...RenderableGCSystem.defaultOptions, ...e };
      this.maxUnusedTime = e.renderableGCMaxUnusedTime;
    }
    get enabled() {
      deprecation("8.15.0", "RenderableGCSystem.enabled is deprecated, please use the GCSystem.enabled instead.");
      return this._renderer.gc.enabled;
    }
    set enabled(e) {
      deprecation("8.15.0", "RenderableGCSystem.enabled is deprecated, please use the GCSystem.enabled instead.");
      this._renderer.gc.enabled = e;
    }
    addManagedHash(e, t) {
      deprecation(
        "8.15.0",
        "RenderableGCSystem.addManagedHash is deprecated, please use the GCSystem.addCollection instead.",
      );
      this._renderer.gc.addCollection(e, t, "hash");
    }
    addManagedArray(e, t) {
      deprecation(
        "8.15.0",
        "RenderableGCSystem.addManagedArray is deprecated, please use the GCSystem.addCollection instead.",
      );
      this._renderer.gc.addCollection(e, t, "array");
    }
    addRenderable(e) {
      deprecation("8.15.0", "RenderableGCSystem.addRenderable is deprecated, please use the GCSystem instead.");
      this._renderer.gc.addResource(e, "renderable");
    }
    run() {
      deprecation("8.15.0", "RenderableGCSystem.run is deprecated, please use the GCSystem instead.");
      this._renderer.gc.run();
    }
    destroy() {
      this._renderer = null;
    }
  };
  RenderableGCSystem.extension = {
    type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem, ExtensionType.CanvasSystem],
    name: "renderableGC",
    priority: 0,
  };
  RenderableGCSystem.defaultOptions = {
    renderableGCActive: true,
    renderableGCMaxUnusedTime: 6e4,
    renderableGCFrequency: 3e4,
  };
  RenderableGCSystemExport = RenderableGCSystem;
});
