var GraphicsGpuData;
var GraphicsPipe;
var initGraphicsPipe = __esm(() => {
  "use strict";

  initExtensions();
  initState();
  initGCManagedHash();
  initPoolGroup();
  initColor32BitToUniform();
  initBatchableGraphics();
  GraphicsGpuData = class {
    static {
      __name(this, "GraphicsGpuData");
    }
    constructor() {
      this.batches = [];
      this.batched = false;
    }
    destroy() {
      this.batches.forEach((e) => {
        BigPool.return(e);
      });
      this.batches.length = 0;
    }
  };
  GraphicsPipe = class {
    static {
      __name(this, "GraphicsPipe");
    }
    constructor(renderer, adaptor) {
      this.state = StateExport.for2d();
      this.renderer = renderer;
      this._adaptor = adaptor;
      this.renderer.runners.contextChange.add(this);
      this._managedGraphics = new GCManagedHash({ renderer, type: "renderable", priority: -1, name: "graphics" });
    }
    contextChange() {
      this._adaptor.contextChange(this.renderer);
    }
    validateRenderable(e) {
      let context = e.context;
      let r = !!e._gpuData;
      let s = this.renderer.graphicsContext.updateGpuContext(context);
      return !!(s.isBatchable || r !== s.isBatchable);
    }
    addRenderable(e, t) {
      let a = this.renderer.graphicsContext.updateGpuContext(e.context);
      if (e.didViewUpdate || !e._gpuData[this.renderer.uid]) {
        this._rebuild(e);
      }
      if (a.isBatchable) {
        this._addToBatcher(e, t);
      } else {
        this.renderer.renderPipes.batch.break(t);
        t.add(e);
      }
    }
    updateRenderable(e) {
      let batches = this._getGpuDataForRenderable(e).batches;
      for (let i = 0; i < batches.length; i++) {
        let s = batches[i];
        s._batcher.updateElement(s);
      }
    }
    execute(e) {
      if (!e.isRenderable) return;
      let renderer = this.renderer;
      let context = e.context;
      if (!renderer.graphicsContext.getGpuContext(context).batches.length) return;
      let customShader = context.customShader || this._adaptor.shader;
      this.state.blendMode = e.groupBlendMode;
      let uniforms = customShader.resources.localUniforms.uniforms;
      uniforms.uTransformMatrix = e.groupTransform;
      uniforms.uRound = renderer._roundPixels | e._roundPixels;
      color32BitToUniform(e.groupColorAlpha, uniforms.uColor, 0);
      this._adaptor.execute(this, e);
    }
    _rebuild(e) {
      let t = this._getGpuDataForRenderable(e);
      let a = this.renderer.graphicsContext.updateGpuContext(e.context);
      t.destroy();
      if (a.isBatchable) {
        this._updateBatchesForRenderable(e, t);
      }
    }
    _addToBatcher(e, t) {
      let batch = this.renderer.renderPipes.batch;
      let batches = this._getGpuDataForRenderable(e).batches;
      for (let i = 0; i < batches.length; i++) {
        let o = batches[i];
        batch.addToBatch(o, t);
      }
    }
    _getGpuDataForRenderable(e) {
      return e._gpuData[this.renderer.uid] || this._initGpuDataForRenderable(e);
    }
    _initGpuDataForRenderable(e) {
      let graphicsGpuData = new GraphicsGpuData();
      e._gpuData[this.renderer.uid] = graphicsGpuData;
      this._managedGraphics.add(e);
      return graphicsGpuData;
    }
    _updateBatchesForRenderable(e, t) {
      let context = e.context;
      let gpuContext = this.renderer.graphicsContext.getGpuContext(context);
      let o = this.renderer._roundPixels | e._roundPixels;
      t.batches = gpuContext.batches.map((d) => {
        let c = BigPool.get(BatchableGraphics);
        d.copyTo(c);
        c.renderable = e;
        c.roundPixels = o;
        return c;
      });
    }
    destroy() {
      this._managedGraphics.destroy();
      this.renderer = null;
      this._adaptor.destroy();
      this._adaptor = null;
      this.state = null;
    }
  };
  GraphicsPipe.extension = { type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes], name: "graphics" };
});
