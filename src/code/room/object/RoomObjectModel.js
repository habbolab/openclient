var RoomObjectModel = class RoomObjectModel {
  static {
    __name(this, "RoomObjectModel");
  }
  static MAP_KEYS_PREFIX = "ROMC_MAP_KEYS_";
  static MAP_VALUES_PREFIX = "ROMC_MAP_VALUES_";
  _numberMap = new Map();
  _stringMap = new Map();
  _objectMap = new Map();
  _numberArrayMap = new Map();
  _stringArrayMap = new Map();
  _numberReadOnlyList = new Set();
  _stringReadOnlyList = new Set();
  _objectReadOnlyList = new Set();
  _numberArrayReadOnlyList = new Set();
  _stringArrayReadOnlyList = new Set();
  _updateID = 0;
  dispose() {
    this._numberMap.clear();
    this._stringMap.clear();
    this._objectMap.clear();
    this._numberArrayMap.clear();
    this._stringArrayMap.clear();
    this._numberReadOnlyList.clear();
    this._stringReadOnlyList.clear();
    this._objectReadOnlyList.clear();
    this._numberArrayReadOnlyList.clear();
    this._stringArrayReadOnlyList.clear();
  }
  hasNumber(e) {
    return this._numberMap.has(e);
  }
  hasNumberArray(e) {
    return this._numberArrayMap.has(e);
  }
  hasString(e) {
    return this._stringMap.has(e);
  }
  hasStringArray(e) {
    return this._stringArrayMap.has(e);
  }
  hasObject(e) {
    return this._objectMap.get(e) != null;
  }
  getObject(e) {
    return this._objectMap.get(e) ?? null;
  }
  getNumber(e) {
    return this._numberMap.get(e) ?? Number.NaN;
  }
  getString(e) {
    return this._stringMap.has(e) ? this._stringMap.get(e) : null;
  }
  getNumberArray(e) {
    let t = this._numberArrayMap.get(e);
    return t != null ? t.slice() : null;
  }
  getStringArray(e) {
    let t = this._stringArrayMap.get(e);
    return t != null ? t.slice() : null;
  }
  getStringToStringMap(e) {
    let t = new HabboMap();
    let r = this.getStringArray(RoomObjectModel.MAP_KEYS_PREFIX + e);
    let a = this.getStringArray(RoomObjectModel.MAP_VALUES_PREFIX + e);
    if (r != null && a != null && r.length === a.length) for (let s = 0; s < r.length; s++) t.add(r[s], a[s]);
    return t;
  }
  setNumber(e, t, r = false) {
    if (!this._numberReadOnlyList.has(e)) {
      if (r) {
        this._numberReadOnlyList.add(e);
      }
      if (this._numberMap.get(e) !== t) {
        this._numberMap.set(e, t);
        this._updateID++;
      }
    }
  }
  setString(e, t, r = false) {
    if (!this._stringReadOnlyList.has(e)) {
      if (r) {
        this._stringReadOnlyList.add(e);
      }
      if (this._stringMap.get(e) !== t) {
        this._stringMap.set(e, t);
        this._updateID++;
      }
    }
  }
  setObject(e, t, r = false) {
    if (this._objectReadOnlyList.has(e)) return;
    let a = this._objectMap.get(e);
    if (t == null) {
      if (a != null) {
        this._objectMap.delete(e);
        this._updateID++;
      }
      return;
    }
    if (r) {
      this._objectReadOnlyList.add(e);
    }
    if (a !== t) {
      this._objectMap.set(e, t);
      this._updateID++;
    }
  }
  setNumberArray(e, t, r = false) {
    if (this._numberArrayReadOnlyList.has(e)) return;
    if (r) {
      this._numberArrayReadOnlyList.add(e);
    }
    let a = t.filter((s) => typeof s == "number");
    if (!this.isSameArray(this._numberArrayMap.get(e) ?? null, a)) {
      this._numberArrayMap.set(e, a);
      this._updateID++;
    }
  }
  setStringArray(e, t, r = false) {
    if (this._stringArrayReadOnlyList.has(e)) return;
    if (r) {
      this._stringArrayReadOnlyList.add(e);
    }
    let a = t.filter((s) => typeof s == "string");
    if (!this.isSameArray(this._stringArrayMap.get(e) ?? null, a)) {
      this._stringArrayMap.set(e, a);
      this._updateID++;
    }
  }
  setStringToStringMap(e, t, r = false) {
    this.setStringArray(RoomObjectModel.MAP_KEYS_PREFIX + e, t.getKeys(), r);
    this.setStringArray(RoomObjectModel.MAP_VALUES_PREFIX + e, t.getValues(), r);
  }
  getUpdateID() {
    return this._updateID;
  }
  isSameArray(e, t) {
    if (e == null || e.length !== t.length) return false;
    for (let r = 0; r < t.length; r++) if (e[r] !== t[r]) return false;
    return true;
  }
};
