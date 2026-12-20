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
    init(root) {
      this.root = root;
      if (root._onRender) {
        this.addOnRender(root);
      }
      root.didChange = true;
      let children = root.children;
      for (let i = 0; i < children.length; i++) {
        let a = children[i];
        a._updateFlags = 15;
        this.addChild(a);
      }
    }
    enableCacheAsTexture(textureOptions = {}) {
      this.textureOptions = textureOptions;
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
      let parentCacheAsTextureRenderGroup = this._parentCacheAsTextureRenderGroup;
      if (parentCacheAsTextureRenderGroup && !parentCacheAsTextureRenderGroup.textureNeedsUpdate) {
        parentCacheAsTextureRenderGroup.updateCacheTexture();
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
      let index = this.renderGroupChildren.indexOf(e);
      if (index > -1) {
        this.renderGroupChildren.splice(index, 1);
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
      let children = e.children;
      for (let i = 0; i < children.length; i++) this.addChild(children[i]);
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
      let children = e.children;
      for (let i = 0; i < children.length; i++) this.removeChild(children[i]);
    }
    removeChildren(e) {
      for (let i = 0; i < e.length; i++) this.removeChild(e[i]);
    }
    onChildUpdate(event) {
      let t = this.childrenToUpdate[event.relativeRenderGroupDepth];
      if (!t) {
        t = this.childrenToUpdate[event.relativeRenderGroupDepth] = { index: 0, list: [] };
      }
      t.list[t.index++] = event;
    }
    updateRenderable(e) {
      if (!(e.globalDisplayStatus < 7)) {
        this.instructionSet.renderPipes[e.renderPipeId].updateRenderable(e);
        e.didViewUpdate = false;
      }
    }
    onChildViewUpdate(event) {
      this.childrenRenderablesToUpdate.list[this.childrenRenderablesToUpdate.index++] = event;
    }
    get isRenderable() {
      return this.root.localDisplayStatus === 7 && this.worldAlpha > 0;
    }
    addOnRender(onRenderContainer) {
      if (this._onRenderContainers.indexOf(onRenderContainer) === -1) {
        this._onRenderContainers.push(onRenderContainer);
      }
    }
    removeOnRender(onRenderContainer) {
      let index = this._onRenderContainers.indexOf(onRenderContainer);
      if (index !== -1) {
        this._onRenderContainers.splice(index, 1);
      }
    }
    runOnRender(e) {
      for (let i = 0; i < this._onRenderContainers.length; i++) this._onRenderContainers[i]._onRender(e);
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
      let children = this.root.children;
      for (let i = 0; i < children.length; i++) this._getChildren(children[i], e);
      return e;
    }
    _getChildren(e, t = []) {
      t.push(e);
      if (e.renderGroup) return t;
      let children = e.children;
      for (let i = 0; i < children.length; i++) this._getChildren(children[i], t);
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
      let parentCacheAsTextureRenderGroup = this._parentCacheAsTextureRenderGroup;
      return parentCacheAsTextureRenderGroup
        ? (this._inverseParentTextureTransform || (this._inverseParentTextureTransform = new Matrix()),
          this._inverseParentTextureTransform
            .copyFrom(this.worldTransform)
            .prepend(parentCacheAsTextureRenderGroup.inverseWorldTransform)
            .translate(
              -parentCacheAsTextureRenderGroup._textureBounds.x,
              -parentCacheAsTextureRenderGroup._textureBounds.y,
            ))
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
