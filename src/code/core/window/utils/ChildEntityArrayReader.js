var ChildEntityArrayReader = class {
  static {
    __name(this, "ChildEntityArrayReader");
  }
  _array = [];
  get numChildren() {
    return this._array.length;
  }
  getChildAt(e) {
    return this._array[e] ?? null;
  }
  getChildByID(e) {
    for (let t of this._array) if (t.id === e) return t;
    return null;
  }
  getChildByName(e) {
    for (let t of this._array) if (t.name === e) return t;
    return null;
  }
  getChildIndex(e) {
    return this._array.indexOf(e);
  }
  groupChildrenWithID(e, t) {
    let r = 0;
    for (let a of this._array)
      if (a.id === e) {
        t.push(a);
        r++;
      }
    return r;
  }
};
