var ChildEntityArray = class extends ChildEntityArrayReader {
  static {
    __name(this, "ChildEntityArray");
  }
  removeChild(unknownICoreWindowUtils3) {
    let index = this._array.indexOf(unknownICoreWindowUtils3);
    return index < 0 ? null : (this._array.splice(index, 1), unknownICoreWindowUtils3);
  }
  addChild(unknownICoreWindowUtils3) {
    this._array.push(unknownICoreWindowUtils3);
    return unknownICoreWindowUtils3;
  }
  addChildAt(unknownICoreWindowUtils3, t) {
    this._array.splice(t, 0, unknownICoreWindowUtils3);
    return unknownICoreWindowUtils3;
  }
  removeChildAt(e) {
    let t = this._array[e] ?? null;
    return t != null ? (this._array.splice(e, 1), t) : null;
  }
  setChildIndex(unknownICoreWindowUtils3, t) {
    let index = this._array.indexOf(unknownICoreWindowUtils3);
    if (index > -1 && t !== index) {
      this._array.splice(index, 1);
      this._array.splice(t, 0, unknownICoreWindowUtils3);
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
