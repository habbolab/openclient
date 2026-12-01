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
    constructor(e, t) {
      this.state = StateExport.for2d();
      this.renderer = e;
      this._adaptor = t;
      this.renderer.runners.contextChange.add(this);
      this._managedGraphics = new GCManagedHash({ renderer: e, type: "renderable", priority: -1, name: "graphics" });
    }
    contextChange() {
      this._adaptor.contextChange(this.renderer);
    }
    validateRenderable(e) {
      let t = e.context;
      let r = !!e._gpuData;
      let s = this.renderer.graphicsContext.updateGpuContext(t);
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
      let r = this._getGpuDataForRenderable(e).batches;
      for (let a = 0; a < r.length; a++) {
        let s = r[a];
        s._batcher.updateElement(s);
      }
    }
    execute(e) {
      if (!e.isRenderable) return;
      let t = this.renderer;
      let r = e.context;
      if (!t.graphicsContext.getGpuContext(r).batches.length) return;
      let s = r.customShader || this._adaptor.shader;
      this.state.blendMode = e.groupBlendMode;
      let o = s.resources.localUniforms.uniforms;
      o.uTransformMatrix = e.groupTransform;
      o.uRound = t._roundPixels | e._roundPixels;
      color32BitToUniform(e.groupColorAlpha, o.uColor, 0);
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
      let r = this.renderer.renderPipes.batch;
      let a = this._getGpuDataForRenderable(e).batches;
      for (let s = 0; s < a.length; s++) {
        let o = a[s];
        r.addToBatch(o, t);
      }
    }
    _getGpuDataForRenderable(e) {
      return e._gpuData[this.renderer.uid] || this._initGpuDataForRenderable(e);
    }
    _initGpuDataForRenderable(e) {
      let t = new GraphicsGpuData();
      e._gpuData[this.renderer.uid] = t;
      this._managedGraphics.add(e);
      return t;
    }
    _updateBatchesForRenderable(e, t) {
      let r = e.context;
      let s = this.renderer.graphicsContext.getGpuContext(r);
      let o = this.renderer._roundPixels | e._roundPixels;
      t.batches = s.batches.map((d) => {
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
