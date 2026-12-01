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
    constructor(e) {
      this._renderer = e;
    }
    render({ container: e, transform: t }) {
      let r = e.parent;
      let a = e.renderGroup.renderGroupParent;
      e.parent = null;
      e.renderGroup.renderGroupParent = null;
      let s = this._renderer;
      let o = renderGroupTempMatrix;
      if (t) {
        o.copyFrom(e.renderGroup.localTransform);
        e.renderGroup.localTransform.copyFrom(t);
      }
      let d = s.renderPipes;
      this._updateCachedRenderGroups(e.renderGroup, null);
      this._updateRenderGroups(e.renderGroup);
      s.globalUniforms.start({
        worldTransformMatrix: t ? e.renderGroup.localTransform : e.renderGroup.worldTransform,
        worldColor: e.renderGroup.worldColorAlpha,
      });
      executeInstructions(e.renderGroup, d);
      if (d.uniformBatch) {
        d.uniformBatch.renderEnd();
      }
      if (t) {
        e.renderGroup.localTransform.copyFrom(o);
      }
      e.parent = r;
      e.renderGroup.renderGroupParent = a;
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
      for (let r = e.renderGroupChildren.length - 1; r >= 0; r--)
        this._updateCachedRenderGroups(e.renderGroupChildren[r], t);
      e.invalidateMatrices();
      if (e.isCachedAsTexture) {
        if (e.textureNeedsUpdate) {
          let r = e.root.getLocalBounds();
          let a = this._renderer;
          let s = e.textureOptions.resolution || a.view.resolution;
          let o = e.textureOptions.antialias ?? a.view.antialias;
          let d = e.textureOptions.scaleMode ?? "linear";
          let c = e.texture;
          r.ceil();
          if (e.texture) {
            TexturePool.returnTexture(e.texture);
          }
          let f = TexturePool.getOptimalTexture({
            width: r.width,
            height: r.height,
            resolution: s,
            antialias: o,
            scaleMode: d,
          });
          e.texture = f;
          if (!e._textureBounds) {
            e._textureBounds = new Bounds();
          }
          e._textureBounds.copyFrom(r);
          if (c !== e.texture && e.renderGroupParent) {
            e.renderGroupParent.structureDidChange = true;
          }
        }
      } else if (e.texture) {
        TexturePool.returnTexture(e.texture);
        e.texture = null;
      }
    }
    _updateRenderGroups(e) {
      let t = this._renderer;
      let r = t.renderPipes;
      e.runOnRender(t);
      e.instructionSet.renderPipes = r;
      if (e.structureDidChange) {
        clearList(e.childrenRenderablesToUpdate.list, 0);
      } else {
        validateRenderables(e, r);
      }
      updateRenderGroupTransforms(e);
      if (e.structureDidChange) {
        e.structureDidChange = false;
        this._buildInstructions(e, t);
      } else {
        this._updateRenderables(e);
      }
      e.childrenRenderablesToUpdate.index = 0;
      t.renderPipes.batch.upload(e.instructionSet);
      if (!(e.isCachedAsTexture && !e.textureNeedsUpdate))
        for (let a = 0; a < e.renderGroupChildren.length; a++) this._updateRenderGroups(e.renderGroupChildren[a]);
    }
    _updateRenderables(e) {
      let { list: t, index: r } = e.childrenRenderablesToUpdate;
      for (let a = 0; a < r; a++) {
        let s = t[a];
        if (s.didViewUpdate) {
          e.updateRenderable(s);
        }
      }
      clearList(t, r);
    }
    _buildInstructions(e, t) {
      let r = e.root;
      let a = e.instructionSet;
      a.reset();
      let s = t.renderPipes ? t : t.batch.renderer;
      let o = s.renderPipes;
      o.batch.buildStart(a);
      o.blendMode.buildStart();
      o.colorMask.buildStart();
      if (r.sortableChildren) {
        r.sortChildren();
      }
      r.collectRenderablesWithEffects(a, s, null);
      o.batch.buildEnd(a);
      o.blendMode.buildEnd(a);
    }
  };
  RenderGroupSystem.extension = {
    type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem, ExtensionType.CanvasSystem],
    name: "renderGroup",
  };
});
