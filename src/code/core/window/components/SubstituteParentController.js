var SubstituteParentController = class extends WindowController {
  static {
    __name(this, "SubstituteParentController");
  }
  static NAME = "_CONTEXT_SUBSTITUTE_PARENT";
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
    this._children = [];
    this._pixelHitTestEnabled = false;
  }
  getGraphicContext(e) {
    return null;
  }
  setupGraphicsContext() {
    return null;
  }
  addChild(windowModel) {
    this._children.push(windowModel);
    return windowModel;
  }
  addChildAt(windowModel, t) {
    let r = windowModel;
    let parent = r.parent;
    if (parent !== null) {
      parent.removeChild(r);
    }
    this._children.splice(t, 0, windowModel);
    r.parent = this;
    return windowModel;
  }
  getChildAt(e) {
    return this._children && e < this._children.length ? this._children[e] : null;
  }
  getChildByID(e) {
    if (this._children) {
      for (let t of this._children) if (t.id === e) return t;
    }
    return null;
  }
  getChildByName(e) {
    if (this._children) {
      for (let t of this._children) if (t.name === e) return t;
    }
    return null;
  }
  findChildByName(e) {
    if (this._children) {
      for (let t of this._children) if (t.name === e) return t;
      for (let t of this._children) {
        let childByName = t.findChildByName(e);
        if (childByName) return childByName;
      }
    }
    return null;
  }
  removeChild(windowModel) {
    let index = this._children.indexOf(windowModel);
    return index > -1 ? (this._children.splice(index, 1), (windowModel.parent = null), windowModel) : null;
  }
  setChildIndex(windowModel, t) {
    let index = this._children.indexOf(windowModel);
    if (index > -1 && t !== index) {
      this._children.splice(index, 1);
      this._children.splice(t, 0, windowModel);
    }
  }
  swapChildren(e, t) {
    if (e === null || t === null || e === t) return;
    let r = this._children.indexOf(e);
    if (r < 0) return;
    let a = this._children.indexOf(t);
    if (!(a < 0)) {
      if (a < r) {
        [e, t] = [t, e];
        [r, a] = [a, r];
      }
      this._children.splice(a, 1);
      this._children.splice(r, 1);
      this._children.splice(r, 0, t);
      this._children.splice(a, 0, e);
    }
  }
  swapChildrenAt(e, t) {
    this.swapChildren(this._children[e], this._children[t]);
  }
};
