var RoomObjectManager = class {
  static {
    __name(this, "RoomObjectManager");
  }
  _objects = new HabboMap({ dynamicProperties: false });
  _objectsPerType = new HabboMap();
  dispose() {
    this.reset();
    this._objects.dispose();
    this._objectsPerType.dispose();
  }
  createObject(objectId, stateCount, type) {
    return this.addObject(String(objectId), type, new RoomObject(objectId, stateCount, type));
  }
  getObject(objectId) {
    return this._objects.getValue(String(objectId)) ?? null;
  }
  getObjects() {
    return this._objects.getValues();
  }
  getObjectWithIndex(index) {
    return this._objects.getWithIndex(index) ?? null;
  }
  getObjectCount() {
    return this._objects.length;
  }
  getObjectCountForType(type) {
    return this.getObjectsForType(type, false)?.length ?? 0;
  }
  getObjectWithIndexAndType(index, type) {
    return this.getObjectsForType(type, false)?.getWithIndex(index) ?? null;
  }
  disposeObject(objectId) {
    let key = String(objectId);
    let object = this._objects.remove(key) ?? null;
    return object == null
      ? false
      : (this.getObjectsForType(object.getType(), false)?.remove(key), object.dispose(), true);
  }
  reset() {
    for (let i = 0; i < this._objects.length; i++) this._objects.getWithIndex(i)?.dispose();
    this._objects.reset();
    for (let i = 0; i < this._objectsPerType.length; i++) this._objectsPerType.getWithIndex(i)?.dispose();
    this._objectsPerType.reset();
  }
  addObject(key, type, roomObjectController) {
    return this._objects.getValue(key) != null
      ? (roomObjectController.dispose(), null)
      : (this._objects.add(key, roomObjectController),
        this.getObjectsForType(type)?.add(key, roomObjectController),
        roomObjectController);
  }
  getObjectsForType(type, create = true) {
    let objects = this._objectsPerType.getValue(type) ?? null;
    if (objects == null && create) {
      objects = new HabboMap();
      this._objectsPerType.add(type, objects);
    }
    return objects;
  }
};
