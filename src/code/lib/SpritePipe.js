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
    addRenderable(sprite, instructionSet) {
      let gpuSprite = this._getGpuSprite(sprite);
      if (sprite.didViewUpdate) {
        this._updateBatchableSprite(sprite, gpuSprite);
      }
      this._renderer.renderPipes.batch.addToBatch(gpuSprite, instructionSet);
    }
    updateRenderable(sprite) {
      let gpuSprite = this._getGpuSprite(sprite);
      if (sprite.didViewUpdate) {
        this._updateBatchableSprite(sprite, gpuSprite);
      }
      gpuSprite._batcher.updateElement(gpuSprite);
    }
    validateRenderable(sprite) {
      let gpuSprite = this._getGpuSprite(sprite);
      return !gpuSprite._batcher.checkAndUpdateTexture(gpuSprite, sprite._texture);
    }
    _updateBatchableSprite(sprite, batchableSprite) {
      batchableSprite.bounds = sprite.visualBounds;
      batchableSprite.texture = sprite._texture;
    }
    _getGpuSprite(sprite) {
      return sprite._gpuData[this._renderer.uid] || this._initGPUSprite(sprite);
    }
    _initGPUSprite(sprite) {
      let batchableSprite = new BatchableSprite();
      batchableSprite.renderable = sprite;
      batchableSprite.transform = sprite.groupTransform;
      batchableSprite.texture = sprite._texture;
      batchableSprite.bounds = sprite.visualBounds;
      batchableSprite.roundPixels = this._renderer._roundPixels | sprite._roundPixels;
      sprite._gpuData[this._renderer.uid] = batchableSprite;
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
