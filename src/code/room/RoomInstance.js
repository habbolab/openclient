var RoomInstance = class {
  constructor(roomId, container) {
    this.id = roomId;
    this._container = container;
  }
  static {
    __name(this, "RoomInstance");
  }
  _numberValues = new Map();
  _stringValues = new Map();
  _numberReadOnlyList = [];
  _stringReadOnlyList = [];
  _managers = new HabboMap();
  _updateCategories = [];
  _renderer = null;
  dispose() {
    for (let manager of this._managers.getValues()) manager.dispose();
    this._managers.dispose();
    this._renderer?.dispose();
    this._renderer = null;
    this._container = null;
    this._updateCategories.length = 0;
    this._numberValues.clear();
    this._stringValues.clear();
    this._numberReadOnlyList.length = 0;
    this._stringReadOnlyList.length = 0;
  }
  hasNumberValue(key) {
    return this._numberValues.has(key);
  }
  getNumber(key) {
    return this._numberValues.get(key) ?? Number.NaN;
  }
  setNumber(key, value, readOnly = false) {
    if (!this._numberReadOnlyList.includes(key)) {
      if (readOnly) {
        this._numberReadOnlyList.push(key);
      }
      if (this._numberValues.get(key) !== value) {
        this._numberValues.set(key, value);
      }
    }
  }
  getString(key) {
    return this._stringValues.get(key) ?? null;
  }
  setString(key, value, readOnly = false) {
    if (!this._stringReadOnlyList.includes(key)) {
      if (readOnly) {
        this._stringReadOnlyList.push(key);
      }
      if (this._stringValues.get(key) !== value) {
        this._stringValues.set(key, value);
      }
    }
  }
  addObjectUpdateCategory(updateCategorie) {
    if (!this._updateCategories.includes(updateCategorie)) {
      this._updateCategories.push(updateCategorie);
    }
  }
  removeObjectUpdateCategory(updateCategorie) {
    let index = this._updateCategories.indexOf(updateCategorie);
    if (index >= 0) {
      this._updateCategories.splice(index, 1);
    }
  }
  update() {
    let timer = getTimer();
    for (let i = this._updateCategories.length - 1; i >= 0; i--) {
      let objectManager = this.getObjectManager(this._updateCategories[i]);
      if (objectManager != null)
        for (let j = objectManager.getObjectCount() - 1; j >= 0; j--)
          objectManager.getObjectWithIndex(j)?.getEventHandler()?.update(timer);
    }
  }
  createRoomObject(objectId, type, category) {
    return this._container?.createRoomObject(this.id, objectId, type, category) ?? null;
  }
  createObjectInternal(objectId, stateCount, type, category) {
    let objectManager = this.createObjectManager(category);
    if (objectManager == null) return null;
    let object = objectManager.createObject(objectId, stateCount, type);
    if (object != null) {
      this._renderer?.feedRoomObject(object);
    }
    return object;
  }
  getObject(objectId, category) {
    return this.getObjectManager(category)?.getObject(objectId) ?? null;
  }
  getObjects(category) {
    return this.getObjectManager(category)?.getObjects() ?? [];
  }
  getObjectWithIndex(index, category) {
    return this.getObjectManager(category)?.getObjectWithIndex(index) ?? null;
  }
  getObjectCount(category) {
    return this.getObjectManager(category)?.getObjectCount() ?? 0;
  }
  getObjectWithIndexAndType(index, type, category) {
    return this.getObjectManager(category)?.getObjectWithIndexAndType(index, type) ?? null;
  }
  getObjectCountForType(type, category) {
    return this.getObjectManager(category)?.getObjectCountForType(type) ?? 0;
  }
  disposeObject(objectId, category) {
    let objectManager = this.getObjectManager(category);
    let object = objectManager?.getObject(objectId) ?? null;
    return objectManager == null || object == null
      ? false
      : (object.tearDown(), this._renderer?.removeRoomObject(object), objectManager.disposeObject(objectId));
  }
  disposeObjects(category) {
    let objectManager = this.getObjectManager(category);
    if (objectManager == null) return 0;
    let objectCount = objectManager.getObjectCount();
    for (let i = 0; i < objectCount; i++) {
      let objectWithIndex = objectManager.getObjectWithIndex(i);
      if (objectWithIndex != null) {
        this._renderer?.removeRoomObject(objectWithIndex);
        objectWithIndex.dispose();
      }
    }
    objectManager.reset();
    return objectCount;
  }
  setRenderer(renderer) {
    if (renderer === this._renderer || (this._renderer?.dispose(), (this._renderer = renderer), this._renderer == null))
      return;
    this._renderer.reset();
    let objectManagerIds = this.getObjectManagerIds();
    for (let i = objectManagerIds.length - 1; i >= 0; i--) {
      let category = objectManagerIds[i];
      let objectCount = this.getObjectCount(category);
      for (let j = objectCount - 1; j >= 0; j--) {
        let objectWithIndex = this.getObjectWithIndex(j, category);
        if (objectWithIndex != null) {
          this._renderer.feedRoomObject(objectWithIndex);
        }
      }
    }
  }
  getRenderer() {
    return this._renderer;
  }
  getObjectManagerIds() {
    return this._managers
      .getKeys()
      .map((key) => Number.parseInt(key, 10))
      .filter((id) => !Number.isNaN(id));
  }
  hasUninitializedObjects() {
    for (let objectManager of this._managers.getValues()) {
      let objectCount = objectManager.getObjectCount();
      for (let i = 0; i < objectCount; i++) if (!objectManager.getObjectWithIndex(i)?.isInitialized()) return true;
    }
    return false;
  }
  createObjectManager(category) {
    let key = String(category);
    let value = this._managers.getValue(key) ?? null;
    if (value != null) return value;
    let objectManager = this._container?.isContentAvailable() ?? null;
    if (objectManager != null) {
      this._managers.add(key, objectManager);
    }
    return objectManager;
  }
  getObjectManager(category) {
    return this._managers.getValue(String(category)) ?? null;
  }
};
