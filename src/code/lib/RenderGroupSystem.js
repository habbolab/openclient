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
    render({ container, transform }) {
      let parent = container.parent;
      let renderGroupParent = container.renderGroup.renderGroupParent;
      container.parent = null;
      container.renderGroup.renderGroupParent = null;
      let renderer = this._renderer;
      let savedTransform = renderGroupTempMatrix;
      if (transform) {
        savedTransform.copyFrom(container.renderGroup.localTransform);
        container.renderGroup.localTransform.copyFrom(transform);
      }
      let renderPipes = renderer.renderPipes;
      this._updateCachedRenderGroups(container.renderGroup, null);
      this._updateRenderGroups(container.renderGroup);
      renderer.globalUniforms.start({
        worldTransformMatrix: transform ? container.renderGroup.localTransform : container.renderGroup.worldTransform,
        worldColor: container.renderGroup.worldColorAlpha,
      });
      executeInstructions(container.renderGroup, renderPipes);
      if (renderPipes.uniformBatch) {
        renderPipes.uniformBatch.renderEnd();
      }
      if (transform) {
        container.renderGroup.localTransform.copyFrom(savedTransform);
      }
      container.parent = parent;
      container.renderGroup.renderGroupParent = renderGroupParent;
    }
    destroy() {
      this._renderer = null;
    }
    _updateCachedRenderGroups(renderGroup, parentCacheAsTextureRenderGroup) {
      renderGroup._parentCacheAsTextureRenderGroup = parentCacheAsTextureRenderGroup;
      if (renderGroup.isCachedAsTexture) {
        if (!renderGroup.textureNeedsUpdate) return;
        parentCacheAsTextureRenderGroup = renderGroup;
      }
      for (let i = renderGroup.renderGroupChildren.length - 1; i >= 0; i--)
        this._updateCachedRenderGroups(renderGroup.renderGroupChildren[i], parentCacheAsTextureRenderGroup);
      renderGroup.invalidateMatrices();
      if (renderGroup.isCachedAsTexture) {
        if (renderGroup.textureNeedsUpdate) {
          let localBounds = renderGroup.root.getLocalBounds();
          let renderer = this._renderer;
          let resolution = renderGroup.textureOptions.resolution || renderer.view.resolution;
          let antialias = renderGroup.textureOptions.antialias ?? renderer.view.antialias;
          let scaleMode = renderGroup.textureOptions.scaleMode ?? "linear";
          let texture = renderGroup.texture;
          localBounds.ceil();
          if (renderGroup.texture) {
            TexturePool.returnTexture(renderGroup.texture);
          }
          let optimalTexture = TexturePool.getOptimalTexture({
            width: localBounds.width,
            height: localBounds.height,
            resolution,
            antialias,
            scaleMode,
          });
          renderGroup.texture = optimalTexture;
          if (!renderGroup._textureBounds) {
            renderGroup._textureBounds = new Bounds();
          }
          renderGroup._textureBounds.copyFrom(localBounds);
          if (texture !== renderGroup.texture && renderGroup.renderGroupParent) {
            renderGroup.renderGroupParent.structureDidChange = true;
          }
        }
      } else if (renderGroup.texture) {
        TexturePool.returnTexture(renderGroup.texture);
        renderGroup.texture = null;
      }
    }
    _updateRenderGroups(renderGroup) {
      let renderer = this._renderer;
      let renderPipes = renderer.renderPipes;
      renderGroup.runOnRender(renderer);
      renderGroup.instructionSet.renderPipes = renderPipes;
      if (renderGroup.structureDidChange) {
        clearList(renderGroup.childrenRenderablesToUpdate.list, 0);
      } else {
        validateRenderables(renderGroup, renderPipes);
      }
      updateRenderGroupTransforms(renderGroup);
      if (renderGroup.structureDidChange) {
        renderGroup.structureDidChange = false;
        this._buildInstructions(renderGroup, renderer);
      } else {
        this._updateRenderables(renderGroup);
      }
      renderGroup.childrenRenderablesToUpdate.index = 0;
      renderer.renderPipes.batch.upload(renderGroup.instructionSet);
      if (!(renderGroup.isCachedAsTexture && !renderGroup.textureNeedsUpdate))
        for (let i = 0; i < renderGroup.renderGroupChildren.length; i++)
          this._updateRenderGroups(renderGroup.renderGroupChildren[i]);
    }
    _updateRenderables(renderGroup) {
      let { list: childrenRenderablesToUpdate, index: childrenRenderablesToUpdate2 } =
        renderGroup.childrenRenderablesToUpdate;
      for (let i = 0; i < childrenRenderablesToUpdate2; i++) {
        let renderable = childrenRenderablesToUpdate[i];
        if (renderable.didViewUpdate) {
          renderGroup.updateRenderable(renderable);
        }
      }
      clearList(childrenRenderablesToUpdate, childrenRenderablesToUpdate2);
    }
    _buildInstructions(renderGroup, rendererOrPipes) {
      let root = renderGroup.root;
      let instructionSet = renderGroup.instructionSet;
      instructionSet.reset();
      let renderer = rendererOrPipes.renderPipes ? rendererOrPipes : rendererOrPipes.batch.renderer;
      let renderPipes = renderer.renderPipes;
      renderPipes.batch.buildStart(instructionSet);
      renderPipes.blendMode.buildStart();
      renderPipes.colorMask.buildStart();
      if (root.sortableChildren) {
        root.sortChildren();
      }
      root.collectRenderablesWithEffects(instructionSet, renderer, null);
      renderPipes.batch.buildEnd(instructionSet);
      renderPipes.blendMode.buildEnd(instructionSet);
    }
  };
  RenderGroupSystem.extension = {
    type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem, ExtensionType.CanvasSystem],
    name: "renderGroup",
  };
});
