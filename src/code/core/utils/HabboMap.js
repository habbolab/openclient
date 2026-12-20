var HabboMap = class HabboMap extends FlashProxy {
  static {
    __name(this, "HabboMap");
  }
  constructor() {
    super();
    return new globalThis.Proxy(this, {
      get: __name(
        (e, t, r) =>
          e.disposed
            ? Reflect.get(e, t, r)
            : typeof t == "string" && !(t in e)
              ? e._dictionary.get(t)
              : Reflect.get(e, t, r),
        "get",
      ),
      set: __name(
        (e, t, r, a) =>
          e.disposed
            ? Reflect.set(e, t, r, a)
            : typeof t == "string" && !(t in e)
              ? (e.setProperty(t, r), true)
              : Reflect.set(e, t, r, a),
        "set",
      ),
      ownKeys: __name((e) => {
        let t = Reflect.ownKeys(e);
        return e.disposed ? t : [...t, ...e._keys.map((r) => String(r))];
      }, "ownKeys"),
      getOwnPropertyDescriptor: __name(
        (e, t) =>
          !e.disposed && typeof t == "string" && e._dictionary.has(t)
            ? { configurable: true, enumerable: true, value: e._dictionary.get(t), writable: true }
            : Reflect.getOwnPropertyDescriptor(e, t),
        "getOwnPropertyDescriptor",
      ),
    });
  }
  _length = 0;
  _dictionary = new globalThis.Map();
  _array = [];
  _keys = [];
  get length() {
    return this._length;
  }
  get disposed() {
    return this._dictionary == null;
  }
  dispose() {
    this._dictionary = null;
    this._length = 0;
    this._array = null;
    this._keys = null;
  }
  reset() {
    this._dictionary = new globalThis.Map();
    this._length = 0;
    this._array = [];
    this._keys = [];
  }
  unshift(e, t) {
    return this._dictionary.get(e) != null
      ? false
      : (this._dictionary.set(e, t), this._array.unshift(t), this._keys.unshift(e), this._length++, true);
  }
  add(e, t) {
    return this._dictionary.get(e) != null
      ? false
      : (this._dictionary.set(e, t),
        (this._array[this._length] = t),
        (this._keys[this._length] = e),
        this._length++,
        true);
  }
  replace(e, t) {
    if (this._dictionary.get(e) == null) return false;
    let index = this._keys.indexOf(e);
    this._dictionary.set(e, t);
    this._array[index] = t;
    return true;
  }
  remove(e) {
    let t = this._dictionary.get(e) ?? null;
    if (t == null) return null;
    let index = this._keys.indexOf(e);
    if (index >= 0) {
      this._array.splice(index, 1);
      this._keys.splice(index, 1);
      this._length--;
    }
    this._dictionary.delete(e);
    return t;
  }
  getWithIndex(e) {
    return e < 0 || e >= this._length ? null : this._array[e];
  }
  getKey(e) {
    return e < 0 || e >= this._length ? null : this._keys[e];
  }
  getValueByIndex(e) {
    return e < 0 || e >= this._length ? null : this._array[e];
  }
  getKeys() {
    return this._keys.slice();
  }
  hasKey(e) {
    return this._dictionary.has(e);
  }
  getValue(e) {
    return this._dictionary.get(e);
  }
  getValues() {
    return this._array.slice();
  }
  hasValue(e) {
    return this._array.indexOf(e) > -1;
  }
  indexOf(e) {
    return this._array.indexOf(e);
  }
  concatenate(e) {
    for (let t of e.getKeys()) this.add(t, e.getValue(t));
  }
  clone() {
    let habboMap = new HabboMap();
    habboMap.concatenate(this);
    return habboMap;
  }
  getProperty(e) {
    return this._dictionary.get(e);
  }
  setProperty(e, t) {
    this._dictionary.set(e, t);
    let index = this._keys.indexOf(e);
    if (index === -1) {
      this._array[this._length] = t;
      this._keys[this._length] = e;
      this._length++;
    } else {
      this._array.splice(index, 1, t);
    }
  }
  nextNameIndex(e) {
    return e < this._length ? e + 1 : 0;
  }
  nextName(e) {
    return String(this._keys[e - 1]);
  }
  nextValue(e) {
    return this._array[e - 1];
  }
  callProperty(e) {
    return (typeof e == "string" ? e : e.localName) === "toString" ? "HabboMap" : null;
  }
};
