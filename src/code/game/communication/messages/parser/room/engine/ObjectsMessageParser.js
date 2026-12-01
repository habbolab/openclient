var ObjectsMessageParser = class {
  static {
    __name(this, "ObjectsMessageParser");
  }
  _objects = [];
  flush() {
    this._objects = [];
    return true;
  }
  getObjectCount() {
    return this._objects.length;
  }
  getObject(e) {
    if (e < 0 || e >= this.getObjectCount()) return null;
    let t = this._objects[e] ?? null;
    if (t) {
      t.setReadOnly();
    }
    return t;
  }
  parse(e) {
    if (!e) return false;
    this._objects = [];
    let t = new HabboMap();
    let r = e.readInteger();
    for (let s = 0; s < r; s++) t.add(e.readInteger(), e.readString());
    let a = e.readInteger();
    for (let s = 0; s < a; s++) {
      let o = ObjectDataParser.parseObjectData(e);
      if (o) {
        o.ownerName = t.getValue(o.ownerId) ?? "";
        this._objects.push(o);
      }
    }
    return true;
  }
};
