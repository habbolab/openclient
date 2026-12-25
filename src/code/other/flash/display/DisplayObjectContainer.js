var DisplayObjectContainer = class extends DisplayObject {
  static {
    __name(this, "DisplayObjectContainer");
  }
  children = [];
  _mouseChildren = true;
  _selfReparentDepth = 0;
  get mouseChildren() {
    return this._mouseChildren;
  }
  set mouseChildren(mouseChildren) {
    this._mouseChildren = mouseChildren;
    this.getPixiContainer().interactiveChildren = mouseChildren;
    this.updateEventMode();
  }
  get mouseEnabled() {
    return this._mouseEnabled;
  }
  set mouseEnabled(mouseEnabled) {
    this._mouseEnabled = mouseEnabled;
    this.updateEventMode();
  }
  resolveEventMode() {
    return this._mouseEnabled
      ? this._doubleClickEnabled
        ? "dynamic"
        : "static"
      : this._mouseChildren
        ? "passive"
        : "none";
  }
  getDisplayChildren() {
    return this.children;
  }
  get numChildren() {
    return this.children.length;
  }
  addChild(child) {
    return this.addChildAt(child, this.children.length);
  }
  addChildAt(child, index) {
    let isSameParent = false;
    if (child.parent) {
      isSameParent = child.parent == this;
      if (isSameParent) {
        this._selfReparentDepth++;
      }
      child.parent.removeChild(child);
    }
    let clampedIndex = Math.max(0, Math.min(index, this.children.length));
    let pixiIndex = clampedIndex + this.getGraphicsChildCount();
    let contentContainer = this.getContentContainer();
    this.children.splice(clampedIndex, 0, child);
    contentContainer.addChildAt(child.getPixiContainer(), pixiIndex);
    child.parent = this;
    assignStage(child, this.resolveStage(), this._selfReparentDepth > 0);
    if (isSameParent) {
      this._selfReparentDepth--;
    }
    return child;
  }
  getChildAt(index) {
    let child = this.children[index];
    if (!child) throw new Error(`Child index out of range: ${index}`);
    return child;
  }
  getChildByName(name) {
    return this.children.find((child) => child.name === name) ?? null;
  }
  getChildIndex(child) {
    return this.children.indexOf(child);
  }
  contains(child) {
    return this.getChildIndex(child) >= 0;
  }
  removeChild(child) {
    let index = this.children.indexOf(child);
    if (index < 0) throw new Error("Provided display object is not a child of this container");
    return this.removeChildAt(index);
  }
  removeChildAt(index) {
    let child = this.getChildAt(index);
    this.children.splice(index, 1);
    this.getContentContainer().removeChild(child.getPixiContainer());
    child.parent = null;
    assignStage(child, null, this._selfReparentDepth > 0);
    return child;
  }
  setChildIndex(child, index) {
    let childIndex = this.getChildIndex(child);
    if (childIndex < 0) throw new Error("Provided display object is not a child of this container");
    let clampedIndex = Math.max(0, Math.min(index, this.children.length - 1));
    let pixiIndex = clampedIndex + this.getGraphicsChildCount();
    let contentContainer = this.getContentContainer();
    this.children.splice(childIndex, 1);
    this.children.splice(clampedIndex, 0, child);
    contentContainer.setChildIndex(child.getPixiContainer(), pixiIndex);
  }
  swapChildren(firstChild, secondChild) {
    let childIndex = this.getChildIndex(firstChild);
    let secondChildIndex = this.getChildIndex(secondChild);
    if (childIndex < 0 || secondChildIndex < 0)
      throw new Error("Provided display object is not a child of this container");
    this.children[childIndex] = secondChild;
    this.children[secondChildIndex] = firstChild;
    this.getContentContainer().swapChildren(firstChild.getPixiContainer(), secondChild.getPixiContainer());
  }
  swapChildrenAt(firstIndex, secondIndex) {
    let firstChild = this.getChildAt(firstIndex);
    let secondChild = this.getChildAt(secondIndex);
    if (firstChild === secondChild) return;
    let contentContainer = this.getContentContainer();
    let graphicsChildCount = this.getGraphicsChildCount();
    let firstContentIndex = firstIndex + graphicsChildCount;
    let secondContentIndex = secondIndex + graphicsChildCount;
    if (
      contentContainer.children[firstContentIndex] !== firstChild.getPixiContainer() ||
      contentContainer.children[secondContentIndex] !== secondChild.getPixiContainer()
    ) {
      this.swapChildren(firstChild, secondChild);
      return;
    }
    this.children[firstIndex] = secondChild;
    this.children[secondIndex] = firstChild;
    contentContainer.children[firstContentIndex] = secondChild.getPixiContainer();
    contentContainer.children[secondContentIndex] = firstChild.getPixiContainer();
    let renderGroup = contentContainer.renderGroup ?? contentContainer.parentRenderGroup;
    if (renderGroup) {
      renderGroup.structureDidChange = true;
    }
    contentContainer._didContainerChangeTick++;
  }
};
