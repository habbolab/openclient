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
  parse(wrapper) {
    if (!wrapper) return false;
    this._objects = [];
    let habboMap = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) habboMap.add(wrapper.readInteger(), wrapper.readString());
    let count2 = wrapper.readInteger();
    for (let i = 0; i < count2; i++) {
      let o = ObjectDataParser.parseObjectData(wrapper);
      if (o) {
        o.ownerName = habboMap.getValue(o.ownerId) ?? "";
        this._objects.push(o);
      }
    }
    return true;
  }
};
