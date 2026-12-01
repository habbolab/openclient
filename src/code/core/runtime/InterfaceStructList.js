var InterfaceStructList = class {
  static {
    __name(this, "InterfaceStructList");
  }
  _list = [];
  get length() {
    return this._list.length;
  }
  get disposed() {
    return this._list == null;
  }
  dispose() {
    for (; this._list.length > 0;) this._list.pop()?.dispose();
    this._list = null;
  }
  insert(e) {
    this._list.push(e);
    return this._list.length;
  }
  remove(e) {
    if (e >= 0 && e < this._list.length) {
      let [t] = this._list.splice(e, 1);
      return t;
    }
    throw new Error("Index out of range!");
  }
  find(e) {
    return this.getStructByInterface(e)?.unknown ?? null;
  }
  getStructByInterface(e) {
    let t = getQualifiedClassName(e);
    return this._list.find((r) => r.iis === t) ?? null;
  }
  getIndexByInterface(e) {
    let t = getQualifiedClassName(e);
    return this._list.findIndex((r) => r.iis === t);
  }
  mapStructsByInterface(e, t) {
    let r = getQualifiedClassName(e);
    let a = this._list.filter((s) => s.iis === r);
    t.push(...a);
    return a.length;
  }
  getStructByImplementor(e) {
    return this._list.find((t) => t.unknown === e) ?? null;
  }
  getIndexByImplementor(e) {
    return this._list.findIndex((t) => t.unknown === e);
  }
  mapStructsByImplementor(e, t) {
    let r = this._list.filter((a) => a.unknown === e);
    t.push(...r);
    return r.length;
  }
  getStructByIndex(e) {
    return this._list[e] ?? null;
  }
  getTotalReferenceCount() {
    return this._list.reduce((e, t) => e + t.references, 0);
  }
};
