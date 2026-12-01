var RoomObjectManager = class {
  static {
    __name(this, "RoomObjectManager");
  }
  _objects = new HabboMap();
  _objectsPerType = new HabboMap();
  dispose() {
    this.reset();
    this._objects.dispose();
    this._objectsPerType.dispose();
  }
  createObject(e, t, r) {
    return this.addObject(String(e), r, new RoomObject(e, t, r));
  }
  getObject(e) {
    return this._objects.getValue(String(e)) ?? null;
  }
  getObjects() {
    return this._objects.getValues();
  }
  getObjectWithIndex(e) {
    return this._objects.getWithIndex(e) ?? null;
  }
  getObjectCount() {
    return this._objects.length;
  }
  getObjectCountForType(e) {
    return this.getObjectsForType(e, false)?.length ?? 0;
  }
  getObjectWithIndexAndType(e, t) {
    return this.getObjectsForType(t, false)?.getWithIndex(e) ?? null;
  }
  disposeObject(e) {
    let t = String(e);
    let r = this._objects.remove(t) ?? null;
    return r == null ? false : (this.getObjectsForType(r.getType(), false)?.remove(t), r.dispose(), true);
  }
  reset() {
    for (let e = 0; e < this._objects.length; e++) this._objects.getWithIndex(e)?.dispose();
    this._objects.reset();
    for (let e = 0; e < this._objectsPerType.length; e++) this._objectsPerType.getWithIndex(e)?.dispose();
    this._objectsPerType.reset();
  }
  addObject(e, t, r) {
    return this._objects.getValue(e) != null
      ? (r.dispose(), null)
      : (this._objects.add(e, r), this.getObjectsForType(t)?.add(e, r), r);
  }
  getObjectsForType(e, t = true) {
    let r = this._objectsPerType.getValue(e) ?? null;
    if (r == null && t) {
      r = new HabboMap();
      this._objectsPerType.add(e, r);
    }
    return r;
  }
};
