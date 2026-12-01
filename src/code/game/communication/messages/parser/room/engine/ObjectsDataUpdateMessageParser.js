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
  parse(e) {
    if (!e) return false;
    let t = e.readInteger();
    this._objects = [];
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = ObjectDataParser.parseStuffData(e);
      let o = 0;
      let d = s.getLegacyString();
      if (!Number.isNaN(Number.parseFloat(d))) {
        o = Number.parseInt(d, 10);
      }
      this._objects.push(new ObjectData(a, o, s));
    }
    return true;
  }
};
