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
  addChild(e) {
    this._children.push(e);
    return e;
  }
  addChildAt(e, t) {
    let r = e;
    let a = r.parent;
    if (a !== null) {
      a.removeChild(r);
    }
    this._children.splice(t, 0, e);
    r.parent = this;
    return e;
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
        let r = t.findChildByName(e);
        if (r) return r;
      }
    }
    return null;
  }
  removeChild(e) {
    let t = this._children.indexOf(e);
    return t > -1 ? (this._children.splice(t, 1), (e.parent = null), e) : null;
  }
  setChildIndex(e, t) {
    let r = this._children.indexOf(e);
    if (r > -1 && t !== r) {
      this._children.splice(r, 1);
      this._children.splice(t, 0, e);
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
