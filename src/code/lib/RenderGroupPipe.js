var RenderGroupPipe;
var initRenderGroupPipe = __esm(() => {
  "use strict";

  initExtensions();
  initMatrix();
  initPoolGroup();
  initBatchableSprite();
  initExecuteInstructions();
  RenderGroupPipe = class {
    static {
      __name(this, "RenderGroupPipe");
    }
    constructor(renderer) {
      this._renderer = renderer;
    }
    addRenderGroup(e, t) {
      if (e.isCachedAsTexture) {
        this._addRenderableCacheAsTexture(e, t);
      } else {
        this._addRenderableDirect(e, t);
      }
    }
    execute(e) {
      if (e.isRenderable) {
        if (e.isCachedAsTexture) {
          this._executeCacheAsTexture(e);
        } else {
          this._executeDirect(e);
        }
      }
    }
    destroy() {
      this._renderer = null;
    }
    _addRenderableDirect(e, t) {
      this._renderer.renderPipes.batch.break(t);
      if (e._batchableRenderGroup) {
        BigPool.return(e._batchableRenderGroup);
        e._batchableRenderGroup = null;
      }
      t.add(e);
    }
    _addRenderableCacheAsTexture(e, t) {
      let batchableRenderGroup = e._batchableRenderGroup ?? (e._batchableRenderGroup = BigPool.get(BatchableSprite));
      batchableRenderGroup.renderable = e.root;
      batchableRenderGroup.transform = e.root.relativeGroupTransform;
      batchableRenderGroup.texture = e.texture;
      batchableRenderGroup.bounds = e._textureBounds;
      t.add(e);
      this._renderer.renderPipes.blendMode.pushBlendMode(e, e.root.groupBlendMode, t);
      this._renderer.renderPipes.batch.addToBatch(batchableRenderGroup, t);
      this._renderer.renderPipes.blendMode.popBlendMode(t);
    }
    _executeCacheAsTexture(e) {
      if (e.textureNeedsUpdate) {
        e.textureNeedsUpdate = false;
        let t = new Matrix().translate(-e._textureBounds.x, -e._textureBounds.y);
        this._renderer.renderTarget.push({ target: e.texture, clear: true, frame: e.texture.frame });
        this._renderer.globalUniforms.push({ worldTransformMatrix: t, worldColor: 4294967295, offset: { x: 0, y: 0 } });
        executeInstructions(e, this._renderer.renderPipes);
        this._renderer.renderTarget.finishRenderPass();
        this._renderer.renderTarget.pop();
        this._renderer.globalUniforms.pop();
      }
      e._batchableRenderGroup._batcher.updateElement(e._batchableRenderGroup);
      e._batchableRenderGroup._batcher.geometry.buffers[0].update();
    }
    _executeDirect(e) {
      this._renderer.globalUniforms.push({
        worldTransformMatrix: e.inverseParentTextureTransform,
        worldColor: e.worldColorAlpha,
      });
      executeInstructions(e, this._renderer.renderPipes);
      this._renderer.globalUniforms.pop();
    }
  };
  RenderGroupPipe.extension = {
    type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes, ExtensionType.CanvasPipes],
    name: "renderGroup",
  };
});
