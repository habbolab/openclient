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
    constructor(renderer) {
      this._renderer = renderer;
      this._managedContexts = new GCManagedHash({ renderer, type: "resource", name: "graphicsContext" });
    }
    init(options) {
      CanvasGraphicsContextSystem.defaultOptions.bezierSmoothness =
        options?.bezierSmoothness ?? CanvasGraphicsContextSystem.defaultOptions.bezierSmoothness;
    }
    getContextRenderData(context) {
      return this.getGpuContext(context).graphicsData || this._initContextRenderData(context);
    }
    updateGpuContext(context) {
      let gpuData = context._gpuData;
      let hadGpuContext = !!gpuData[this._renderer.uid];
      let gpuContext = gpuData[this._renderer.uid] || this._initContext(context);
      if (context.dirty || !hadGpuContext) {
        if (hadGpuContext) {
          gpuContext.reset();
        }
        gpuContext.isBatchable = false;
        context.dirty = false;
      }
      return gpuContext;
    }
    getGpuContext(context) {
      return context._gpuData[this._renderer.uid] || this._initContext(context);
    }
    _initContextRenderData(context) {
      let canvasGraphicsContextRenderData = new CanvasGraphicsContextRenderData();
      let gpuContext = this.getGpuContext(context);
      gpuContext.graphicsData = canvasGraphicsContextRenderData;
      canvasGraphicsContextRenderData.init();
      return canvasGraphicsContextRenderData;
    }
    _initContext(context) {
      let canvasGraphicsContext = new CanvasGraphicsContext();
      canvasGraphicsContext.context = context;
      context._gpuData[this._renderer.uid] = canvasGraphicsContext;
      this._managedContexts.add(context);
      return canvasGraphicsContext;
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
