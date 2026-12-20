var ObjectsDataUpdateMessageParser = class {
  static {
    __name(this, "ObjectsDataUpdateMessageParser");
  }
  _objects = [];
  get objectCount() {
    return this._objects.length;
  }
  getObjectData(index) {
    return index < 0 || index >= this.objectCount ? null : (this._objects[index] ?? null);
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
      let id = wrapper.readInteger();
      let stuffData = ObjectDataParser.parseStuffData(wrapper);
      let state = 0;
      let legacyString = stuffData.getLegacyString();
      if (!Number.isNaN(Number.parseFloat(legacyString))) {
        state = Number.parseInt(legacyString, 10);
      }
      this._objects.push(new ObjectData(id, state, stuffData));
    }
    return true;
  }
};
