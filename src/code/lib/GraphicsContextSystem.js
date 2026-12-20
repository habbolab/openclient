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
        this.batches.forEach((batch) => {
          BigPool.return(batch);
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
    init(options) {
      let maxTextures = options.maxTextures;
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
    init(options) {
      GraphicsContextSystem.defaultOptions.bezierSmoothness =
        options?.bezierSmoothness ?? GraphicsContextSystem.defaultOptions.bezierSmoothness;
    }
    getContextRenderData(context) {
      return context._gpuData[this._renderer.uid].graphicsData || this._initContextRenderData(context);
    }
    updateGpuContext(context) {
      let hasGpuContext = !!context._gpuData[this._renderer.uid];
      let gpuContext = context._gpuData[this._renderer.uid] || this._initContext(context);
      if (context.dirty || !hasGpuContext) {
        if (hasGpuContext) {
          gpuContext.reset();
        }
        buildContextBatches(context, gpuContext);
        let batchMode = context.batchMode;
        if (context.customShader || batchMode === "no-batch") {
          gpuContext.isBatchable = false;
        } else {
          if (batchMode === "auto") {
            gpuContext.isBatchable = gpuContext.geometryData.vertices.length < 400;
          } else {
            gpuContext.isBatchable = true;
          }
        }
        context.dirty = false;
      }
      return gpuContext;
    }
    getGpuContext(context) {
      return context._gpuData[this._renderer.uid] || this._initContext(context);
    }
    _initContextRenderData(context) {
      let renderData = BigPool.get(GraphicsContextRenderData, {
        maxTextures: this._renderer.limits.maxBatchableTextures,
      });
      let gpuContext = context._gpuData[this._renderer.uid];
      let { batches: contextBatches, geometryData } = gpuContext;
      gpuContext.graphicsData = renderData;
      let length = geometryData.vertices.length;
      let indexCount = geometryData.indices.length;
      for (let i = 0; i < contextBatches.length; i++) contextBatches[i].applyTransform = false;
      let batcher = renderData.batcher;
      batcher.ensureAttributeBuffer(length);
      batcher.ensureIndexBuffer(indexCount);
      batcher.begin();
      for (let i = 0; i < contextBatches.length; i++) {
        let batch = contextBatches[i];
        batcher.add(batch);
      }
      batcher.finish(renderData.instructions);
      let geometry = batcher.geometry;
      geometry.indexBuffer.setDataWithSize(batcher.indexBuffer, batcher.indexSize, true);
      geometry.buffers[0].setDataWithSize(batcher.attributeBuffer.float32View, batcher.attributeSize, true);
      let batches = batcher.batches;
      for (let i = 0; i < batcher.batchIndex; i++) {
        let batch = batches[i];
        batch.bindGroup = getTextureBatchBindGroup(
          batch.textures.textures,
          batch.textures.count,
          this._renderer.limits.maxBatchableTextures,
        );
      }
      return renderData;
    }
    _initContext(context) {
      let gpuGraphicsContext = new GpuGraphicsContext();
      gpuGraphicsContext.context = context;
      context._gpuData[this._renderer.uid] = gpuGraphicsContext;
      this._managedContexts.add(context);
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
