var RoomInstance = class {
  constructor(e, t) {
    this.id = e;
    this._container = t;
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
  addObjectUpdateCategory(e) {
    if (!this._updateCategories.includes(e)) {
      this._updateCategories.push(e);
    }
  }
  removeObjectUpdateCategory(e) {
    let t = this._updateCategories.indexOf(e);
    if (t >= 0) {
      this._updateCategories.splice(t, 1);
    }
  }
  update() {
    let e = getTimer();
    for (let t = this._updateCategories.length - 1; t >= 0; t--) {
      let r = this.getObjectManager(this._updateCategories[t]);
      if (r != null)
        for (let a = r.getObjectCount() - 1; a >= 0; a--) r.getObjectWithIndex(a)?.getEventHandler()?.update(e);
    }
  }
  createRoomObject(e, t, r) {
    return this._container?.createRoomObject(this.id, e, t, r) ?? null;
  }
  createObjectInternal(e, t, r, a) {
    let s = this.createObjectManager(a);
    if (s == null) return null;
    let o = s.createObject(e, t, r);
    if (o != null) {
      this._renderer?.feedRoomObject(o);
    }
    return o;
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
    let r = this.getObjectManager(t);
    let a = r?.getObject(e) ?? null;
    return r == null || a == null ? false : (a.tearDown(), this._renderer?.removeRoomObject(a), r.disposeObject(e));
  }
  disposeObjects(e) {
    let t = this.getObjectManager(e);
    if (t == null) return 0;
    let r = t.getObjectCount();
    for (let a = 0; a < r; a++) {
      let s = t.getObjectWithIndex(a);
      if (s != null) {
        this._renderer?.removeRoomObject(s);
        s.dispose();
      }
    }
    t.reset();
    return r;
  }
  setRenderer(e) {
    if (e === this._renderer || (this._renderer?.dispose(), (this._renderer = e), this._renderer == null)) return;
    this._renderer.reset();
    let t = this.getObjectManagerIds();
    for (let r = t.length - 1; r >= 0; r--) {
      let a = t[r];
      let s = this.getObjectCount(a);
      for (let o = s - 1; o >= 0; o--) {
        let d = this.getObjectWithIndex(o, a);
        if (d != null) {
          this._renderer.feedRoomObject(d);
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
      let t = e.getObjectCount();
      for (let r = 0; r < t; r++) if (!e.getObjectWithIndex(r)?.isInitialized()) return true;
    }
    return false;
  }
  createObjectManager(e) {
    let t = String(e);
    let r = this._managers.getValue(t) ?? null;
    if (r != null) return r;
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
