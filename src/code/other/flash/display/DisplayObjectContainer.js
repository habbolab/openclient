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
  addChild(e) {
    return this.addChildAt(e, this.children.length);
  }
  addChildAt(e, t) {
    let r = false;
    if (e.parent) {
      r = e.parent == this;
      if (r) {
        this._selfReparentDepth++;
      }
      e.parent.removeChild(e);
    }
    let a = Math.max(0, Math.min(t, this.children.length));
    let s = a + this.getGraphicsChildCount();
    let contentContainer = this.getContentContainer();
    this.children.splice(a, 0, e);
    contentContainer.addChildAt(e.getPixiContainer(), s);
    e.parent = this;
    assignStage(e, this.resolveStage(), this._selfReparentDepth > 0);
    if (r) {
      this._selfReparentDepth--;
    }
    return e;
  }
  getChildAt(e) {
    let t = this.children[e];
    if (!t) throw new Error(`Child index out of range: ${e}`);
    return t;
  }
  getChildByName(e) {
    return this.children.find((t) => t.name === e) ?? null;
  }
  getChildIndex(e) {
    return this.children.indexOf(e);
  }
  contains(e) {
    return this.getChildIndex(e) >= 0;
  }
  removeChild(e) {
    let index = this.children.indexOf(e);
    if (index < 0) throw new Error("Provided display object is not a child of this container");
    return this.removeChildAt(index);
  }
  removeChildAt(e) {
    let t = this.getChildAt(e);
    this.children.splice(e, 1);
    this.getContentContainer().removeChild(t.getPixiContainer());
    t.parent = null;
    assignStage(t, null, this._selfReparentDepth > 0);
    return t;
  }
  setChildIndex(e, t) {
    let childIndex = this.getChildIndex(e);
    if (childIndex < 0) throw new Error("Provided display object is not a child of this container");
    let a = Math.max(0, Math.min(t, this.children.length - 1));
    let s = a + this.getGraphicsChildCount();
    let contentContainer = this.getContentContainer();
    this.children.splice(childIndex, 1);
    this.children.splice(a, 0, e);
    contentContainer.setChildIndex(e.getPixiContainer(), s);
  }
  swapChildren(e, t) {
    let childIndex = this.getChildIndex(e);
    let childIndex2 = this.getChildIndex(t);
    if (childIndex < 0 || childIndex2 < 0) throw new Error("Provided display object is not a child of this container");
    this.children[childIndex] = t;
    this.children[childIndex2] = e;
    this.getContentContainer().swapChildren(e.getPixiContainer(), t.getPixiContainer());
  }
  swapChildrenAt(e, t) {
    this.swapChildren(this.getChildAt(e), this.getChildAt(t));
  }
};
