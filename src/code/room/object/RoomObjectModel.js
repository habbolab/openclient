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
  hasNumber(key) {
    return this._numberMap.has(key);
  }
  hasNumberArray(key) {
    return this._numberArrayMap.has(key);
  }
  hasString(key) {
    return this._stringMap.has(key);
  }
  hasStringArray(key) {
    return this._stringArrayMap.has(key);
  }
  hasObject(key) {
    return this._objectMap.get(key) != null;
  }
  getObject(key) {
    return this._objectMap.get(key) ?? null;
  }
  getNumber(key) {
    return this._numberMap.get(key) ?? Number.NaN;
  }
  getString(key) {
    return this._stringMap.has(key) ? this._stringMap.get(key) : null;
  }
  getNumberArray(key) {
    let array = this._numberArrayMap.get(key);
    return array != null ? array.slice() : null;
  }
  getStringArray(key) {
    let array = this._stringArrayMap.get(key);
    return array != null ? array.slice() : null;
  }
  getStringToStringMap(mapName) {
    let habboMap = new HabboMap();
    let stringArray = this.getStringArray(RoomObjectModel.MAP_KEYS_PREFIX + mapName);
    let stringArray2 = this.getStringArray(RoomObjectModel.MAP_VALUES_PREFIX + mapName);
    if (stringArray != null && stringArray2 != null && stringArray.length === stringArray2.length)
      for (let i = 0; i < stringArray.length; i++) habboMap.add(stringArray[i], stringArray2[i]);
    return habboMap;
  }
  setNumber(key, value, readOnly = false) {
    if (!this._numberReadOnlyList.has(key)) {
      if (readOnly) {
        this._numberReadOnlyList.add(key);
      }
      if (this._numberMap.get(key) !== value) {
        this._numberMap.set(key, value);
        this._updateID++;
      }
    }
  }
  setString(key, value, readOnly = false) {
    if (!this._stringReadOnlyList.has(key)) {
      if (readOnly) {
        this._stringReadOnlyList.add(key);
      }
      if (this._stringMap.get(key) !== value) {
        this._stringMap.set(key, value);
        this._updateID++;
      }
    }
  }
  setObject(key, value, readOnly = false) {
    if (this._objectReadOnlyList.has(key)) return;
    let current = this._objectMap.get(key);
    if (value == null) {
      if (current != null) {
        this._objectMap.delete(key);
        this._updateID++;
      }
      return;
    }
    if (readOnly) {
      this._objectReadOnlyList.add(key);
    }
    if (current !== value) {
      this._objectMap.set(key, value);
      this._updateID++;
    }
  }
  setNumberArray(key, values, readOnly = false) {
    if (this._numberArrayReadOnlyList.has(key)) return;
    if (readOnly) {
      this._numberArrayReadOnlyList.add(key);
    }
    let numbers = values.filter((value) => typeof value == "number");
    if (!this.isSameArray(this._numberArrayMap.get(key) ?? null, numbers)) {
      this._numberArrayMap.set(key, numbers);
      this._updateID++;
    }
  }
  setStringArray(key, values, readOnly = false) {
    if (this._stringArrayReadOnlyList.has(key)) return;
    if (readOnly) {
      this._stringArrayReadOnlyList.add(key);
    }
    let strings = values.filter((value) => typeof value == "string");
    if (!this.isSameArray(this._stringArrayMap.get(key) ?? null, strings)) {
      this._stringArrayMap.set(key, strings);
      this._updateID++;
    }
  }
  setStringToStringMap(mapName, map, readOnly = false) {
    this.setStringArray(RoomObjectModel.MAP_KEYS_PREFIX + mapName, map.getKeys(), readOnly);
    this.setStringArray(RoomObjectModel.MAP_VALUES_PREFIX + mapName, map.getValues(), readOnly);
  }
  getUpdateID() {
    return this._updateID;
  }
  isSameArray(existing, next) {
    if (existing == null || existing.length !== next.length) return false;
    for (let i = 0; i < next.length; i++) if (existing[i] !== next[i]) return false;
    return true;
  }
};
