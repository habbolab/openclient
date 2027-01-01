var GraphicsGpuData;
var AbstractGraphicsPipe;
var initGraphicsGpuData = __esm(() => {
  "use strict";

  initState();
  initGCManagedHash();
  initPoolGroup();
  initColor32BitToUniform();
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
  AbstractGraphicsPipe = class {
    static {
      __name(this, "AbstractGraphicsPipe");
    }
    constructor(renderer, adaptor, name) {
      this.state = StateExport.for2d();
      this.renderer = renderer;
      this._adaptor = adaptor;
      this.renderer.runners.contextChange.add(this);
      this._managedGraphics = new GCManagedHash({ renderer, type: "renderable", priority: -1, name });
    }
    contextChange() {
      this._adaptor.contextChange(this.renderer);
    }
    validateRenderable(graphics) {
      let context = graphics.context;
      let hasGpuData = !!graphics._gpuData;
      let gpuContext = this._contextSystem.updateGpuContext(context);
      return !!(gpuContext.isBatchable || hasGpuData !== gpuContext.isBatchable);
    }
    addRenderable(graphics, instructionSet) {
      let gpuContext = this._contextSystem.updateGpuContext(graphics.context);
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
      if (!this._contextSystem.getGpuContext(context).batches.length) return;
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
      let gpuContext = this._contextSystem.updateGpuContext(graphics.context);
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
      let context = this._contextSystem.getGpuContext(graphics.context);
      let roundPixels = this.renderer._roundPixels | graphics._roundPixels;
      gpuData.batches = context.batches.map((sourceBatch) => {
        let batch = BigPool.get(this._batchableClass);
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
});
