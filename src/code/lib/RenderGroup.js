var RenderGroup;
var initRenderGroup = __esm(() => {
  "use strict";

  initMatrix();
  initInstructionSet();
  initTexturePool();
  RenderGroup = class {
    static {
      __name(this, "RenderGroup");
    }
    constructor() {
      this.renderPipeId = "renderGroup";
      this.root = null;
      this.canBundle = false;
      this.renderGroupParent = null;
      this.renderGroupChildren = [];
      this.worldTransform = new Matrix();
      this.worldColorAlpha = 4294967295;
      this.worldColor = 16777215;
      this.worldAlpha = 1;
      this.childrenToUpdate = Object.create(null);
      this.updateTick = 0;
      this.gcTick = 0;
      this.childrenRenderablesToUpdate = { list: [], index: 0 };
      this.structureDidChange = true;
      this.instructionSet = new InstructionSet();
      this._onRenderContainers = [];
      this.textureNeedsUpdate = true;
      this.isCachedAsTexture = false;
      this._matrixDirty = 7;
    }
    init(e) {
      this.root = e;
      if (e._onRender) {
        this.addOnRender(e);
      }
      e.didChange = true;
      let t = e.children;
      for (let r = 0; r < t.length; r++) {
        let a = t[r];
        a._updateFlags = 15;
        this.addChild(a);
      }
    }
    enableCacheAsTexture(e = {}) {
      this.textureOptions = e;
      this.isCachedAsTexture = true;
      this.textureNeedsUpdate = true;
    }
    disableCacheAsTexture() {
      this.isCachedAsTexture = false;
      if (this.texture) {
        TexturePool.returnTexture(this.texture);
        this.texture = null;
      }
    }
    updateCacheTexture() {
      this.textureNeedsUpdate = true;
      let e = this._parentCacheAsTextureRenderGroup;
      if (e && !e.textureNeedsUpdate) {
        e.updateCacheTexture();
      }
    }
    reset() {
      this.instructionSet.destroy();
      this.renderGroupChildren.length = 0;
      for (let e in this.childrenToUpdate) {
        let t = this.childrenToUpdate[e];
        t.list.fill(null);
        t.index = 0;
      }
      this.childrenRenderablesToUpdate.index = 0;
      this.childrenRenderablesToUpdate.list.fill(null);
      this.root = null;
      this.updateTick = 0;
      this.structureDidChange = true;
      this._onRenderContainers.length = 0;
      this.renderGroupParent = null;
      this.disableCacheAsTexture();
    }
    get localTransform() {
      return this.root.localTransform;
    }
    addRenderGroupChild(e) {
      if (e.renderGroupParent) {
        e.renderGroupParent._removeRenderGroupChild(e);
      }
      e.renderGroupParent = this;
      this.renderGroupChildren.push(e);
    }
    _removeRenderGroupChild(e) {
      let t = this.renderGroupChildren.indexOf(e);
      if (t > -1) {
        this.renderGroupChildren.splice(t, 1);
      }
      e.renderGroupParent = null;
    }
    addChild(e) {
      this.structureDidChange = true;
      e.parentRenderGroup = this;
      e.updateTick = -1;
      if (e.parent === this.root) {
        e.relativeRenderGroupDepth = 1;
      } else {
        e.relativeRenderGroupDepth = e.parent.relativeRenderGroupDepth + 1;
      }
      e.didChange = true;
      this.onChildUpdate(e);
      if (e.renderGroup) {
        this.addRenderGroupChild(e.renderGroup);
        return;
      }
      if (e._onRender) {
        this.addOnRender(e);
      }
      let t = e.children;
      for (let r = 0; r < t.length; r++) this.addChild(t[r]);
    }
    removeChild(e) {
      this.structureDidChange = true;
      if (e._onRender) {
        if (!e.renderGroup) {
          this.removeOnRender(e);
        }
      }
      e.parentRenderGroup = null;
      if (e.renderGroup) {
        this._removeRenderGroupChild(e.renderGroup);
        return;
      }
      let t = e.children;
      for (let r = 0; r < t.length; r++) this.removeChild(t[r]);
    }
    removeChildren(e) {
      for (let t = 0; t < e.length; t++) this.removeChild(e[t]);
    }
    onChildUpdate(e) {
      let t = this.childrenToUpdate[e.relativeRenderGroupDepth];
      if (!t) {
        t = this.childrenToUpdate[e.relativeRenderGroupDepth] = { index: 0, list: [] };
      }
      t.list[t.index++] = e;
    }
    updateRenderable(e) {
      if (!(e.globalDisplayStatus < 7)) {
        this.instructionSet.renderPipes[e.renderPipeId].updateRenderable(e);
        e.didViewUpdate = false;
      }
    }
    onChildViewUpdate(e) {
      this.childrenRenderablesToUpdate.list[this.childrenRenderablesToUpdate.index++] = e;
    }
    get isRenderable() {
      return this.root.localDisplayStatus === 7 && this.worldAlpha > 0;
    }
    addOnRender(e) {
      if (this._onRenderContainers.indexOf(e) === -1) {
        this._onRenderContainers.push(e);
      }
    }
    removeOnRender(e) {
      let t = this._onRenderContainers.indexOf(e);
      if (t !== -1) {
        this._onRenderContainers.splice(t, 1);
      }
    }
    runOnRender(e) {
      for (let t = 0; t < this._onRenderContainers.length; t++) this._onRenderContainers[t]._onRender(e);
    }
    destroy() {
      this.disableCacheAsTexture();
      this.renderGroupParent = null;
      this.root = null;
      this.childrenRenderablesToUpdate = null;
      this.childrenToUpdate = null;
      this.renderGroupChildren = null;
      this._onRenderContainers = null;
      this.instructionSet?.destroy();
      this.instructionSet = null;
    }
    getChildren(e = []) {
      let t = this.root.children;
      for (let r = 0; r < t.length; r++) this._getChildren(t[r], e);
      return e;
    }
    _getChildren(e, t = []) {
      t.push(e);
      if (e.renderGroup) return t;
      let r = e.children;
      for (let a = 0; a < r.length; a++) this._getChildren(r[a], t);
      return t;
    }
    invalidateMatrices() {
      this._matrixDirty = 7;
    }
    get inverseWorldTransform() {
      return (this._matrixDirty & 1) === 0
        ? this._inverseWorldTransform
        : ((this._matrixDirty &= -2),
          this._inverseWorldTransform || (this._inverseWorldTransform = new Matrix()),
          this._inverseWorldTransform.copyFrom(this.worldTransform).invert());
    }
    get textureOffsetInverseTransform() {
      return (this._matrixDirty & 2) === 0
        ? this._textureOffsetInverseTransform
        : ((this._matrixDirty &= -3),
          this._textureOffsetInverseTransform || (this._textureOffsetInverseTransform = new Matrix()),
          this._textureOffsetInverseTransform
            .copyFrom(this.inverseWorldTransform)
            .translate(-this._textureBounds.x, -this._textureBounds.y));
    }
    get inverseParentTextureTransform() {
      if ((this._matrixDirty & 4) === 0) return this._inverseParentTextureTransform;
      this._matrixDirty &= -5;
      let e = this._parentCacheAsTextureRenderGroup;
      return e
        ? (this._inverseParentTextureTransform || (this._inverseParentTextureTransform = new Matrix()),
          this._inverseParentTextureTransform
            .copyFrom(this.worldTransform)
            .prepend(e.inverseWorldTransform)
            .translate(-e._textureBounds.x, -e._textureBounds.y))
        : this.worldTransform;
    }
    get cacheToLocalTransform() {
      return this.isCachedAsTexture
        ? this.textureOffsetInverseTransform
        : this._parentCacheAsTextureRenderGroup
          ? this._parentCacheAsTextureRenderGroup.textureOffsetInverseTransform
          : null;
    }
  };
});
