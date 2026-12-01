var GpuGraphicsContext;
var GraphicsContextRenderData;
var GraphicsContextSystem;
var GraphicsContextSystemExport;
var initGraphicsContextSystem = __esm(() => {
  "use strict";

  initExtensions();
  initTextureBatchBindGroup();
  initDefaultBatcher();
  initInstructionSet();
  initGCManagedHash();
  initDeprecation();
  initPoolGroup();
  initBuildContextBatches();
  GpuGraphicsContext = class {
    static {
      __name(this, "GpuGraphicsContext");
    }
    constructor() {
      this.batches = [];
      this.geometryData = { vertices: [], uvs: [], indices: [] };
    }
    reset() {
      if (this.batches) {
        this.batches.forEach((e) => {
          BigPool.return(e);
        });
      }
      if (this.graphicsData) {
        BigPool.return(this.graphicsData);
      }
      this.isBatchable = false;
      this.context = null;
      this.batches.length = 0;
      this.geometryData.indices.length = 0;
      this.geometryData.vertices.length = 0;
      this.geometryData.uvs.length = 0;
      this.graphicsData = null;
    }
    destroy() {
      this.reset();
      this.batches = null;
      this.geometryData = null;
    }
  };
  GraphicsContextRenderData = class {
    static {
      __name(this, "GraphicsContextRenderData");
    }
    constructor() {
      this.instructions = new InstructionSet();
    }
    init(e) {
      let t = e.maxTextures;
      if (this.batcher) {
        this.batcher._updateMaxTextures(t);
      } else {
        this.batcher = new DefaultBatcherExport({ maxTextures: t });
      }
      this.instructions.reset();
    }
    get geometry() {
      deprecation(v8_3_4, "GraphicsContextRenderData#geometry is deprecated, please use batcher.geometry instead.");
      return this.batcher.geometry;
    }
    destroy() {
      this.batcher.destroy();
      this.instructions.destroy();
      this.batcher = null;
      this.instructions = null;
    }
  };
  GraphicsContextSystem = class GraphicsContextSystem {
    static {
      __name(this, "_GraphicsContextSystem");
    }
    constructor(e) {
      this._renderer = e;
      this._managedContexts = new GCManagedHash({ renderer: e, type: "resource", name: "graphicsContext" });
    }
    init(e) {
      GraphicsContextSystem.defaultOptions.bezierSmoothness =
        e?.bezierSmoothness ?? GraphicsContextSystem.defaultOptions.bezierSmoothness;
    }
    getContextRenderData(e) {
      return e._gpuData[this._renderer.uid].graphicsData || this._initContextRenderData(e);
    }
    updateGpuContext(e) {
      let t = !!e._gpuData[this._renderer.uid];
      let r = e._gpuData[this._renderer.uid] || this._initContext(e);
      if (e.dirty || !t) {
        if (t) {
          r.reset();
        }
        buildContextBatches(e, r);
        let a = e.batchMode;
        if (e.customShader || a === "no-batch") {
          r.isBatchable = false;
        } else {
          if (a === "auto") {
            r.isBatchable = r.geometryData.vertices.length < 400;
          } else {
            r.isBatchable = true;
          }
        }
        e.dirty = false;
      }
      return r;
    }
    getGpuContext(e) {
      return e._gpuData[this._renderer.uid] || this._initContext(e);
    }
    _initContextRenderData(e) {
      let t = BigPool.get(GraphicsContextRenderData, { maxTextures: this._renderer.limits.maxBatchableTextures });
      let r = e._gpuData[this._renderer.uid];
      let { batches: a, geometryData: s } = r;
      r.graphicsData = t;
      let o = s.vertices.length;
      let d = s.indices.length;
      for (let b = 0; b < a.length; b++) a[b].applyTransform = false;
      let c = t.batcher;
      c.ensureAttributeBuffer(o);
      c.ensureIndexBuffer(d);
      c.begin();
      for (let b = 0; b < a.length; b++) {
        let _ = a[b];
        c.add(_);
      }
      c.finish(t.instructions);
      let f = c.geometry;
      f.indexBuffer.setDataWithSize(c.indexBuffer, c.indexSize, true);
      f.buffers[0].setDataWithSize(c.attributeBuffer.float32View, c.attributeSize, true);
      let l = c.batches;
      for (let b = 0; b < c.batchIndex; b++) {
        let _ = l[b];
        _.bindGroup = getTextureBatchBindGroup(
          _.textures.textures,
          _.textures.count,
          this._renderer.limits.maxBatchableTextures,
        );
      }
      return t;
    }
    _initContext(e) {
      let t = new GpuGraphicsContext();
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
  GraphicsContextSystem.extension = {
    type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem],
    name: "graphicsContext",
  };
  GraphicsContextSystem.defaultOptions = { bezierSmoothness: 0.5 };
  GraphicsContextSystemExport = GraphicsContextSystem;
});
