var RoomInstance = class {
  constructor(e, container) {
    this.id = e;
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
    for (let e of this._managers.getValues()) e.dispose();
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
  hasNumberValue(e) {
    return this._numberValues.has(e);
  }
  getNumber(e) {
    return this._numberValues.get(e) ?? Number.NaN;
  }
  setNumber(e, t, r = false) {
    if (!this._numberReadOnlyList.includes(e)) {
      if (r) {
        this._numberReadOnlyList.push(e);
      }
      if (this._numberValues.get(e) !== t) {
        this._numberValues.set(e, t);
      }
    }
  }
  getString(e) {
    return this._stringValues.get(e) ?? null;
  }
  setString(e, t, r = false) {
    if (!this._stringReadOnlyList.includes(e)) {
      if (r) {
        this._stringReadOnlyList.push(e);
      }
      if (this._stringValues.get(e) !== t) {
        this._stringValues.set(e, t);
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
  createRoomObject(e, t, r) {
    return this._container?.createRoomObject(this.id, e, t, r) ?? null;
  }
  createObjectInternal(e, t, r, a) {
    let objectManager = this.createObjectManager(a);
    if (objectManager == null) return null;
    let object = objectManager.createObject(e, t, r);
    if (object != null) {
      this._renderer?.feedRoomObject(object);
    }
    return object;
  }
  getObject(e, t) {
    return this.getObjectManager(t)?.getObject(e) ?? null;
  }
  getObjects(e) {
    return this.getObjectManager(e)?.getObjects() ?? [];
  }
  getObjectWithIndex(e, t) {
    return this.getObjectManager(t)?.getObjectWithIndex(e) ?? null;
  }
  getObjectCount(e) {
    return this.getObjectManager(e)?.getObjectCount() ?? 0;
  }
  getObjectWithIndexAndType(e, t, r) {
    return this.getObjectManager(r)?.getObjectWithIndexAndType(e, t) ?? null;
  }
  getObjectCountForType(e, t) {
    return this.getObjectManager(t)?.getObjectCountForType(e) ?? 0;
  }
  disposeObject(e, t) {
    let objectManager = this.getObjectManager(t);
    let object = objectManager?.getObject(e) ?? null;
    return objectManager == null || object == null
      ? false
      : (object.tearDown(), this._renderer?.removeRoomObject(object), objectManager.disposeObject(e));
  }
  disposeObjects(e) {
    let objectManager = this.getObjectManager(e);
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
      let a = objectManagerIds[i];
      let objectCount = this.getObjectCount(a);
      for (let j = objectCount - 1; j >= 0; j--) {
        let objectWithIndex = this.getObjectWithIndex(j, a);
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
      .map((e) => Number.parseInt(e, 10))
      .filter((e) => !Number.isNaN(e));
  }
  hasUninitializedObjects() {
    for (let e of this._managers.getValues()) {
      let objectCount = e.getObjectCount();
      for (let i = 0; i < objectCount; i++) if (!e.getObjectWithIndex(i)?.isInitialized()) return true;
    }
    return false;
  }
  createObjectManager(e) {
    let t = String(e);
    let value = this._managers.getValue(t) ?? null;
    if (value != null) return value;
    let a = this._container?.isContentAvailable() ?? null;
    if (a != null) {
      this._managers.add(t, a);
    }
    return a;
  }
  getObjectManager(e) {
    return this._managers.getValue(String(e)) ?? null;
  }
};
