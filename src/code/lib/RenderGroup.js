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
        let child = children[i];
        child._updateFlags = 15;
        this.addChild(child);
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
      for (let depth in this.childrenToUpdate) {
        let updateQueue = this.childrenToUpdate[depth];
        updateQueue.list.fill(null);
        updateQueue.index = 0;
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
    addRenderGroupChild(renderGroup) {
      if (renderGroup.renderGroupParent) {
        renderGroup.renderGroupParent._removeRenderGroupChild(renderGroup);
      }
      renderGroup.renderGroupParent = this;
      this.renderGroupChildren.push(renderGroup);
    }
    _removeRenderGroupChild(renderGroup) {
      let index = this.renderGroupChildren.indexOf(renderGroup);
      if (index > -1) {
        this.renderGroupChildren.splice(index, 1);
      }
      renderGroup.renderGroupParent = null;
    }
    addChild(child) {
      this.structureDidChange = true;
      child.parentRenderGroup = this;
      child.updateTick = -1;
      if (child.parent === this.root) {
        child.relativeRenderGroupDepth = 1;
      } else {
        child.relativeRenderGroupDepth = child.parent.relativeRenderGroupDepth + 1;
      }
      child.didChange = true;
      this.onChildUpdate(child);
      if (child.renderGroup) {
        this.addRenderGroupChild(child.renderGroup);
        return;
      }
      if (child._onRender) {
        this.addOnRender(child);
      }
      let children = child.children;
      for (let i = 0; i < children.length; i++) this.addChild(children[i]);
    }
    removeChild(child) {
      this.structureDidChange = true;
      if (child._onRender) {
        if (!child.renderGroup) {
          this.removeOnRender(child);
        }
      }
      child.parentRenderGroup = null;
      if (child.renderGroup) {
        this._removeRenderGroupChild(child.renderGroup);
        return;
      }
      let children = child.children;
      for (let i = 0; i < children.length; i++) this.removeChild(children[i]);
    }
    removeChildren(children) {
      for (let i = 0; i < children.length; i++) this.removeChild(children[i]);
    }
    onChildUpdate(event) {
      let updateQueue = this.childrenToUpdate[event.relativeRenderGroupDepth];
      if (!updateQueue) {
        updateQueue = this.childrenToUpdate[event.relativeRenderGroupDepth] = { index: 0, list: [] };
      }
      updateQueue.list[updateQueue.index++] = event;
    }
    updateRenderable(renderable) {
      if (!(renderable.globalDisplayStatus < 7)) {
        this.instructionSet.renderPipes[renderable.renderPipeId].updateRenderable(renderable);
        renderable.didViewUpdate = false;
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
    runOnRender(renderer) {
      for (let i = 0; i < this._onRenderContainers.length; i++) this._onRenderContainers[i]._onRender(renderer);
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
    getChildren(result = []) {
      let children = this.root.children;
      for (let i = 0; i < children.length; i++) this._getChildren(children[i], result);
      return result;
    }
    _getChildren(container, result = []) {
      result.push(container);
      if (container.renderGroup) return result;
      let children = container.children;
      for (let i = 0; i < children.length; i++) this._getChildren(children[i], result);
      return result;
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
