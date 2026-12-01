var ChildEntityArray = class extends ChildEntityArrayReader {
  static {
    __name(this, "ChildEntityArray");
  }
  removeChild(e) {
    let t = this._array.indexOf(e);
    return t < 0 ? null : (this._array.splice(t, 1), e);
  }
  addChild(e) {
    this._array.push(e);
    return e;
  }
  addChildAt(e, t) {
    this._array.splice(t, 0, e);
    return e;
  }
  removeChildAt(e) {
    let t = this._array[e] ?? null;
    return t != null ? (this._array.splice(e, 1), t) : null;
  }
  setChildIndex(e, t) {
    let r = this._array.indexOf(e);
    if (r > -1 && t !== r) {
      this._array.splice(r, 1);
      this._array.splice(t, 0, e);
    }
  }
  swapChildren(e, t) {
    if (e == null || t == null || e === t) return;
    let r = this._array.indexOf(e);
    if (r < 0) return;
    let a = this._array.indexOf(t);
    if (!(a < 0)) {
      if (a < r) {
        let s = e;
        e = t;
        t = s;
        let o = r;
        r = a;
        a = o;
      }
      this._array.splice(a, 1);
      this._array.splice(r, 1);
      this._array.splice(r, 0, t);
      this._array.splice(a, 0, e);
    }
  }
  swapChildrenAt(e, t) {
    let r = this._array[e];
    let a = this._array[t];
    if (r != null && a != null) {
      this.swapChildren(r, a);
    }
  }
};
