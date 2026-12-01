var CanvasGraphicsContext;
var CanvasGraphicsContextRenderData;
var CanvasGraphicsContextSystem;
var CanvasGraphicsContextSystemExport;
var initCanvasGraphicsContextSystem = __esm(() => {
  "use strict";

  initExtensions();
  initInstructionSet();
  initGCManagedHash();
  CanvasGraphicsContext = class {
    static {
      __name(this, "CanvasGraphicsContext");
    }
    constructor() {
      this.isBatchable = false;
    }
    reset() {
      this.isBatchable = false;
      this.context = null;
      if (this.graphicsData) {
        this.graphicsData.destroy();
        this.graphicsData = null;
      }
    }
    destroy() {
      this.reset();
    }
  };
  CanvasGraphicsContextRenderData = class {
    static {
      __name(this, "CanvasGraphicsContextRenderData");
    }
    constructor() {
      this.instructions = new InstructionSet();
    }
    init() {
      this.instructions.reset();
    }
    destroy() {
      this.instructions.destroy();
      this.instructions = null;
    }
  };
  CanvasGraphicsContextSystem = class CanvasGraphicsContextSystem {
    static {
      __name(this, "_CanvasGraphicsContextSystem");
    }
    constructor(e) {
      this._renderer = e;
      this._managedContexts = new GCManagedHash({ renderer: e, type: "resource", name: "graphicsContext" });
    }
    init(e) {
      CanvasGraphicsContextSystem.defaultOptions.bezierSmoothness =
        e?.bezierSmoothness ?? CanvasGraphicsContextSystem.defaultOptions.bezierSmoothness;
    }
    getContextRenderData(e) {
      return this.getGpuContext(e).graphicsData || this._initContextRenderData(e);
    }
    updateGpuContext(e) {
      let t = e._gpuData;
      let r = !!t[this._renderer.uid];
      let a = t[this._renderer.uid] || this._initContext(e);
      if (e.dirty || !r) {
        if (r) {
          a.reset();
        }
        a.isBatchable = false;
        e.dirty = false;
      }
      return a;
    }
    getGpuContext(e) {
      return e._gpuData[this._renderer.uid] || this._initContext(e);
    }
    _initContextRenderData(e) {
      let t = new CanvasGraphicsContextRenderData();
      let r = this.getGpuContext(e);
      r.graphicsData = t;
      t.init();
      return t;
    }
    _initContext(e) {
      let t = new CanvasGraphicsContext();
      t.context = e;
      e._gpuData[this._renderer.uid] = t;
      this._managedContexts.add(e);
      return t;
    }
    destroy() {
      this._managedContexts.destroy();
      this._renderer = null;
    }
  };
  CanvasGraphicsContextSystem.extension = { type: [ExtensionType.CanvasSystem], name: "graphicsContext" };
  CanvasGraphicsContextSystem.defaultOptions = { bezierSmoothness: 0.5 };
  CanvasGraphicsContextSystemExport = CanvasGraphicsContextSystem;
});
