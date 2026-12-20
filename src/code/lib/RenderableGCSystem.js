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
    init(options) {
      options = { ...RenderableGCSystem.defaultOptions, ...options };
      this.maxUnusedTime = options.renderableGCMaxUnusedTime;
    }
    get enabled() {
      deprecation("8.15.0", "RenderableGCSystem.enabled is deprecated, please use the GCSystem.enabled instead.");
      return this._renderer.gc.enabled;
    }
    set enabled(value) {
      deprecation("8.15.0", "RenderableGCSystem.enabled is deprecated, please use the GCSystem.enabled instead.");
      this._renderer.gc.enabled = value;
    }
    addManagedHash(context, collectionKey) {
      deprecation(
        "8.15.0",
        "RenderableGCSystem.addManagedHash is deprecated, please use the GCSystem.addCollection instead.",
      );
      this._renderer.gc.addCollection(context, collectionKey, "hash");
    }
    addManagedArray(context, collectionKey) {
      deprecation(
        "8.15.0",
        "RenderableGCSystem.addManagedArray is deprecated, please use the GCSystem.addCollection instead.",
      );
      this._renderer.gc.addCollection(context, collectionKey, "array");
    }
    addRenderable(renderable) {
      deprecation("8.15.0", "RenderableGCSystem.addRenderable is deprecated, please use the GCSystem instead.");
      this._renderer.gc.addResource(renderable, "renderable");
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
