var ObjectsDataUpdateMessageParser = class {
  static {
    __name(this, "ObjectsDataUpdateMessageParser");
  }
  _objects = [];
  get objectCount() {
    return this._objects.length;
  }
  getObjectData(e) {
    return e < 0 || e >= this.objectCount ? null : (this._objects[e] ?? null);
  }
  flush() {
    this._objects = [];
    return true;
  }
  parse(wrapper) {
    if (!wrapper) return false;
    let count = wrapper.readInteger();
    this._objects = [];
    for (let i = 0; i < count; i++) {
      let a = wrapper.readInteger();
      let s = ObjectDataParser.parseStuffData(wrapper);
      let o = 0;
      let legacyString = s.getLegacyString();
      if (!Number.isNaN(Number.parseFloat(legacyString))) {
        o = Number.parseInt(legacyString, 10);
      }
      this._objects.push(new ObjectData(a, o, s));
    }
    return true;
  }
};
