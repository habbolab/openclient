var GpuGraphicsContext;
var GraphicsContextRenderData;
var GraphicsContextSystem;
var GpuGraphicsContextModule = __esm(() => {
  "use strict";

  initTextureBatchBindGroup();
  initInstructionSet();
  initGCManagedHash();
  initPoolGroup();
  GpuGraphicsContext = class {
    static {
      __name(this, "AbstractGraphicsContextRenderData");
    }
    constructor() {
      this.instructions = new InstructionSet();
    }
    init(options) {
      let batch = options.maxTextures;
      if (this.batcher) {
        this.batcher._updateMaxTextures(batch);
      } else {
        this.batcher = this._createBatcher(batch);
      }
      this.instructions.reset();
    }
    destroy() {
      this.batcher.destroy();
      this.instructions.destroy();
      this.batcher = null;
      this.instructions = null;
    }
  };
  GraphicsContextRenderData = class {
    static {
      __name(this, "AbstractGpuGraphicsContext");
    }
    constructor() {
      this.batches = [];
    }
    reset() {
      if (this.batches) {
        this.batches.forEach((maxTextures) => {
          BigPool.return(maxTextures);
        });
      }
      if (this.graphicsData) {
        BigPool.return(this.graphicsData);
      }
      this.isBatchable = false;
      this.context = null;
      this.batches.length = 0;
      this.graphicsData = null;
    }
    destroy() {
      this.reset();
      this.batches = null;
    }
  };
  GraphicsContextSystem = class {
    static {
      __name(this, "AbstractGraphicsContextSystem");
    }
    constructor(renderer, name) {
      this._renderer = renderer;
      this._managedContexts = new GCManagedHash({ renderer, type: "resource", name });
    }
    getContextRenderData(context) {
      return this._getGpuData(context).graphicsData || this._initContextRenderData(context);
    }
    updateGpuContext(context) {
      let hasGpuContext = !!this._getGpuData(context);
      let gpuContext = this._getGpuData(context) || this._initContext(context);
      if (context.dirty || !hasGpuContext) {
        if (hasGpuContext) {
          gpuContext.reset();
          gpuContext.context = context;
        }
        this._buildContextData(context, gpuContext);
        let batchMode = context.batchMode;
        if (context.customShader || batchMode === "no-batch") {
          gpuContext.isBatchable = false;
        } else {
          if (batchMode === "auto") {
            gpuContext.isBatchable = this._getGeometrySize(gpuContext).attributes < 400;
          } else {
            gpuContext.isBatchable = true;
          }
        }
        context.dirty = false;
      }
      return gpuContext;
    }
    getGpuContext(context) {
      return this._getGpuData(context) || this._initContext(context);
    }
    _getGpuData(context) {
      return context._gpuData[this._renderer.uid];
    }
    _initContextRenderData(context) {
      let maxBatchableTextures = this._renderer.limits.maxBatchableTextures;
      let gpuContext = this._getGpuData(context);
      let renderData = this._getRenderData(maxBatchableTextures, gpuContext);
      let { batches: contextBatches } = gpuContext;
      gpuContext.graphicsData = renderData;
      let { attributes: length, indices: indexCount } = this._getGeometrySize(gpuContext);
      for (let i = 0; i < contextBatches.length; i++) contextBatches[i].applyTransform = false;
      let batcher = renderData.batcher;
      batcher.ensureAttributeBuffer(length);
      batcher.ensureIndexBuffer(indexCount);
      batcher.begin();
      for (let i = 0; i < contextBatches.length; i++) batcher.add(contextBatches[i]);
      batcher.finish(renderData.instructions);
      let geometry = batcher.geometry;
      geometry.indexBuffer.setDataWithSize(batcher.indexBuffer, batcher.indexSize, true);
      geometry.buffers[0].setDataWithSize(batcher.attributeBuffer.float32View, batcher.attributeSize, true);
      let batches = batcher.batches;
      for (let i = 0; i < batcher.batchIndex; i++) {
        let batch = batches[i];
        batch.bindGroup = getTextureBatchBindGroup(batch.textures.textures, batch.textures.count, maxBatchableTextures);
      }
      return renderData;
    }
    _initContext(context) {
      let gpuGraphicsContext = this._createGpuContext();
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
});
