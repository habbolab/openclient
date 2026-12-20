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
      let maxTextures = e.maxTextures;
      if (this.batcher) {
        this.batcher._updateMaxTextures(maxTextures);
      } else {
        this.batcher = new DefaultBatcherExport({ maxTextures });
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
    constructor(renderer) {
      this._renderer = renderer;
      this._managedContexts = new GCManagedHash({ renderer, type: "resource", name: "graphicsContext" });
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
        let batchMode = e.batchMode;
        if (e.customShader || batchMode === "no-batch") {
          r.isBatchable = false;
        } else {
          if (batchMode === "auto") {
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
      let length = s.vertices.length;
      let length2 = s.indices.length;
      for (let i = 0; i < a.length; i++) a[i].applyTransform = false;
      let batcher = t.batcher;
      batcher.ensureAttributeBuffer(length);
      batcher.ensureIndexBuffer(length2);
      batcher.begin();
      for (let i = 0; i < a.length; i++) {
        let _ = a[i];
        batcher.add(_);
      }
      batcher.finish(t.instructions);
      let geometry = batcher.geometry;
      geometry.indexBuffer.setDataWithSize(batcher.indexBuffer, batcher.indexSize, true);
      geometry.buffers[0].setDataWithSize(batcher.attributeBuffer.float32View, batcher.attributeSize, true);
      let batches = batcher.batches;
      for (let i = 0; i < batcher.batchIndex; i++) {
        let _ = batches[i];
        _.bindGroup = getTextureBatchBindGroup(
          _.textures.textures,
          _.textures.count,
          this._renderer.limits.maxBatchableTextures,
        );
      }
      return t;
    }
    _initContext(e) {
      let gpuGraphicsContext = new GpuGraphicsContext();
      gpuGraphicsContext.context = e;
      e._gpuData[this._renderer.uid] = gpuGraphicsContext;
      this._managedContexts.add(e);
      return gpuGraphicsContext;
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
