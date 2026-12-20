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
  getObject(index) {
    if (index < 0 || index >= this.getObjectCount()) return null;
    let object = this._objects[index] ?? null;
    if (object) {
      object.setReadOnly();
    }
    return object;
  }
  parse(wrapper) {
    if (!wrapper) return false;
    this._objects = [];
    let habboMap = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) habboMap.add(wrapper.readInteger(), wrapper.readString());
    let objectCount = wrapper.readInteger();
    for (let i = 0; i < objectCount; i++) {
      let objectData = ObjectDataParser.parseObjectData(wrapper);
      if (objectData) {
        objectData.ownerName = habboMap.getValue(objectData.ownerId) ?? "";
        this._objects.push(objectData);
      }
    }
    return true;
  }
};
