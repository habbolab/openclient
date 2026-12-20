var SpritePipe;
var initSpritePipe = __esm(() => {
  "use strict";

  initExtensions();
  initBatchableSprite();
  SpritePipe = class {
    static {
      __name(this, "SpritePipe");
    }
    constructor(renderer) {
      this._renderer = renderer;
    }
    addRenderable(e, t) {
      let r = this._getGpuSprite(e);
      if (e.didViewUpdate) {
        this._updateBatchableSprite(e, r);
      }
      this._renderer.renderPipes.batch.addToBatch(r, t);
    }
    updateRenderable(e) {
      let t = this._getGpuSprite(e);
      if (e.didViewUpdate) {
        this._updateBatchableSprite(e, t);
      }
      t._batcher.updateElement(t);
    }
    validateRenderable(e) {
      let t = this._getGpuSprite(e);
      return !t._batcher.checkAndUpdateTexture(t, e._texture);
    }
    _updateBatchableSprite(e, t) {
      t.bounds = e.visualBounds;
      t.texture = e._texture;
    }
    _getGpuSprite(e) {
      return e._gpuData[this._renderer.uid] || this._initGPUSprite(e);
    }
    _initGPUSprite(e) {
      let batchableSprite = new BatchableSprite();
      batchableSprite.renderable = e;
      batchableSprite.transform = e.groupTransform;
      batchableSprite.texture = e._texture;
      batchableSprite.bounds = e.visualBounds;
      batchableSprite.roundPixels = this._renderer._roundPixels | e._roundPixels;
      e._gpuData[this._renderer.uid] = batchableSprite;
      return batchableSprite;
    }
    destroy() {
      this._renderer = null;
    }
  };
  SpritePipe.extension = {
    type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes, ExtensionType.CanvasPipes],
    name: "sprite",
  };
});
