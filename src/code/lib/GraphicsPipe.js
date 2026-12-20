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
      this.batches.forEach((batch) => {
        BigPool.return(batch);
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
    validateRenderable(graphics) {
      let context = graphics.context;
      let hasGpuData = !!graphics._gpuData;
      let gpuContext = this.renderer.graphicsContext.updateGpuContext(context);
      return !!(gpuContext.isBatchable || hasGpuData !== gpuContext.isBatchable);
    }
    addRenderable(graphics, instructionSet) {
      let gpuContext = this.renderer.graphicsContext.updateGpuContext(graphics.context);
      if (graphics.didViewUpdate || !graphics._gpuData[this.renderer.uid]) {
        this._rebuild(graphics);
      }
      if (gpuContext.isBatchable) {
        this._addToBatcher(graphics, instructionSet);
      } else {
        this.renderer.renderPipes.batch.break(instructionSet);
        instructionSet.add(graphics);
      }
    }
    updateRenderable(graphics) {
      let batches = this._getGpuDataForRenderable(graphics).batches;
      for (let i = 0; i < batches.length; i++) {
        let batch = batches[i];
        batch._batcher.updateElement(batch);
      }
    }
    execute(graphics) {
      if (!graphics.isRenderable) return;
      let renderer = this.renderer;
      let context = graphics.context;
      if (!renderer.graphicsContext.getGpuContext(context).batches.length) return;
      let customShader = context.customShader || this._adaptor.shader;
      this.state.blendMode = graphics.groupBlendMode;
      let uniforms = customShader.resources.localUniforms.uniforms;
      uniforms.uTransformMatrix = graphics.groupTransform;
      uniforms.uRound = renderer._roundPixels | graphics._roundPixels;
      color32BitToUniform(graphics.groupColorAlpha, uniforms.uColor, 0);
      this._adaptor.execute(this, graphics);
    }
    _rebuild(graphics) {
      let gpuData = this._getGpuDataForRenderable(graphics);
      let gpuContext = this.renderer.graphicsContext.updateGpuContext(graphics.context);
      gpuData.destroy();
      if (gpuContext.isBatchable) {
        this._updateBatchesForRenderable(graphics, gpuData);
      }
    }
    _addToBatcher(graphics, instructionSet) {
      let batch = this.renderer.renderPipes.batch;
      let batches = this._getGpuDataForRenderable(graphics).batches;
      for (let i = 0; i < batches.length; i++) {
        let batchable = batches[i];
        batch.addToBatch(batchable, instructionSet);
      }
    }
    _getGpuDataForRenderable(graphics) {
      return graphics._gpuData[this.renderer.uid] || this._initGpuDataForRenderable(graphics);
    }
    _initGpuDataForRenderable(graphics) {
      let graphicsGpuData = new GraphicsGpuData();
      graphics._gpuData[this.renderer.uid] = graphicsGpuData;
      this._managedGraphics.add(graphics);
      return graphicsGpuData;
    }
    _updateBatchesForRenderable(graphics, gpuData) {
      let context = graphics.context;
      let gpuContext = this.renderer.graphicsContext.getGpuContext(context);
      let roundPixels = this.renderer._roundPixels | graphics._roundPixels;
      gpuData.batches = gpuContext.batches.map((sourceBatch) => {
        let batch = BigPool.get(BatchableGraphics);
        sourceBatch.copyTo(batch);
        batch.renderable = graphics;
        batch.roundPixels = roundPixels;
        return batch;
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
