var renderGroupTempMatrix;
var RenderGroupSystem;
var initRenderGroupSystem = __esm(() => {
  "use strict";

  initExtensions();
  initMatrix();
  initTexturePool();
  initBounds();
  initClearList();
  initExecuteInstructions();
  initUpdateRenderGroupTransforms();
  initValidateRenderables();
  renderGroupTempMatrix = new Matrix();
  RenderGroupSystem = class {
    static {
      __name(this, "RenderGroupSystem");
    }
    constructor(renderer) {
      this._renderer = renderer;
    }
    render({ container: e, transform: t }) {
      let parent = e.parent;
      let renderGroupParent = e.renderGroup.renderGroupParent;
      e.parent = null;
      e.renderGroup.renderGroupParent = null;
      let renderer = this._renderer;
      let o = renderGroupTempMatrix;
      if (t) {
        o.copyFrom(e.renderGroup.localTransform);
        e.renderGroup.localTransform.copyFrom(t);
      }
      let renderPipes = renderer.renderPipes;
      this._updateCachedRenderGroups(e.renderGroup, null);
      this._updateRenderGroups(e.renderGroup);
      renderer.globalUniforms.start({
        worldTransformMatrix: t ? e.renderGroup.localTransform : e.renderGroup.worldTransform,
        worldColor: e.renderGroup.worldColorAlpha,
      });
      executeInstructions(e.renderGroup, renderPipes);
      if (renderPipes.uniformBatch) {
        renderPipes.uniformBatch.renderEnd();
      }
      if (t) {
        e.renderGroup.localTransform.copyFrom(o);
      }
      e.parent = parent;
      e.renderGroup.renderGroupParent = renderGroupParent;
    }
    destroy() {
      this._renderer = null;
    }
    _updateCachedRenderGroups(e, t) {
      e._parentCacheAsTextureRenderGroup = t;
      if (e.isCachedAsTexture) {
        if (!e.textureNeedsUpdate) return;
        t = e;
      }
      for (let i = e.renderGroupChildren.length - 1; i >= 0; i--)
        this._updateCachedRenderGroups(e.renderGroupChildren[i], t);
      e.invalidateMatrices();
      if (e.isCachedAsTexture) {
        if (e.textureNeedsUpdate) {
          let localBounds = e.root.getLocalBounds();
          let renderer = this._renderer;
          let resolution = e.textureOptions.resolution || renderer.view.resolution;
          let antialias = e.textureOptions.antialias ?? renderer.view.antialias;
          let scaleMode = e.textureOptions.scaleMode ?? "linear";
          let texture = e.texture;
          localBounds.ceil();
          if (e.texture) {
            TexturePool.returnTexture(e.texture);
          }
          let optimalTexture = TexturePool.getOptimalTexture({
            width: localBounds.width,
            height: localBounds.height,
            resolution,
            antialias,
            scaleMode,
          });
          e.texture = optimalTexture;
          if (!e._textureBounds) {
            e._textureBounds = new Bounds();
          }
          e._textureBounds.copyFrom(localBounds);
          if (texture !== e.texture && e.renderGroupParent) {
            e.renderGroupParent.structureDidChange = true;
          }
        }
      } else if (e.texture) {
        TexturePool.returnTexture(e.texture);
        e.texture = null;
      }
    }
    _updateRenderGroups(e) {
      let renderer = this._renderer;
      let renderPipes = renderer.renderPipes;
      e.runOnRender(renderer);
      e.instructionSet.renderPipes = renderPipes;
      if (e.structureDidChange) {
        clearList(e.childrenRenderablesToUpdate.list, 0);
      } else {
        validateRenderables(e, renderPipes);
      }
      updateRenderGroupTransforms(e);
      if (e.structureDidChange) {
        e.structureDidChange = false;
        this._buildInstructions(e, renderer);
      } else {
        this._updateRenderables(e);
      }
      e.childrenRenderablesToUpdate.index = 0;
      renderer.renderPipes.batch.upload(e.instructionSet);
      if (!(e.isCachedAsTexture && !e.textureNeedsUpdate))
        for (let i = 0; i < e.renderGroupChildren.length; i++) this._updateRenderGroups(e.renderGroupChildren[i]);
    }
    _updateRenderables(e) {
      let { list: childrenRenderablesToUpdate, index: childrenRenderablesToUpdate2 } = e.childrenRenderablesToUpdate;
      for (let i = 0; i < childrenRenderablesToUpdate2; i++) {
        let s = childrenRenderablesToUpdate[i];
        if (s.didViewUpdate) {
          e.updateRenderable(s);
        }
      }
      clearList(childrenRenderablesToUpdate, childrenRenderablesToUpdate2);
    }
    _buildInstructions(e, t) {
      let root = e.root;
      let instructionSet = e.instructionSet;
      instructionSet.reset();
      let s = t.renderPipes ? t : t.batch.renderer;
      let renderPipes = s.renderPipes;
      renderPipes.batch.buildStart(instructionSet);
      renderPipes.blendMode.buildStart();
      renderPipes.colorMask.buildStart();
      if (root.sortableChildren) {
        root.sortChildren();
      }
      root.collectRenderablesWithEffects(instructionSet, s, null);
      renderPipes.batch.buildEnd(instructionSet);
      renderPipes.blendMode.buildEnd(instructionSet);
    }
  };
  RenderGroupSystem.extension = {
    type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem, ExtensionType.CanvasSystem],
    name: "renderGroup",
  };
});
