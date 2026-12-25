var HabboMap = class HabboMap extends FlashProxy {
  static {
    __name(this, "HabboMap");
  }
  constructor({ dynamicProperties: hasDynamicProperties = true } = {}) {
    if ((super(), !!hasDynamicProperties))
      return new globalThis.Proxy(this, {
        get: __name(
          (target, property, receiver) =>
            target.disposed
              ? Reflect.get(target, property, receiver)
              : typeof property == "string" && !(property in target)
                ? target._dictionary.get(property)
                : Reflect.get(target, property, receiver),
          "get",
        ),
        set: __name(
          (target, property, value, receiver) =>
            target.disposed
              ? Reflect.set(target, property, value, receiver)
              : typeof property == "string" && !(property in target)
                ? (target.setProperty(property, value), true)
                : Reflect.set(target, property, value, receiver),
          "set",
        ),
        ownKeys: __name((target) => {
          let keys = Reflect.ownKeys(target);
          return target.disposed ? keys : [...keys, ...target._keys.map((key) => String(key))];
        }, "ownKeys"),
        getOwnPropertyDescriptor: __name(
          (target, property) =>
            !target.disposed && typeof property == "string" && target._dictionary.has(property)
              ? { configurable: true, enumerable: true, value: target._dictionary.get(property), writable: true }
              : Reflect.getOwnPropertyDescriptor(target, property),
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
  unshift(key, value) {
    return this._dictionary.get(key) != null
      ? false
      : (this._dictionary.set(key, value), this._array.unshift(value), this._keys.unshift(key), this._length++, true);
  }
  add(key, value) {
    return this._dictionary.get(key) != null
      ? false
      : (this._dictionary.set(key, value),
        (this._array[this._length] = value),
        (this._keys[this._length] = key),
        this._length++,
        true);
  }
  replace(key, value) {
    if (this._dictionary.get(key) == null) return false;
    let index = this._keys.indexOf(key);
    this._dictionary.set(key, value);
    this._array[index] = value;
    return true;
  }
  remove(key) {
    let value = this._dictionary.get(key) ?? null;
    if (value == null) return null;
    let arrayIndex =
      typeof key == "string" && typeof value == "object" && this._dictionary.size === this._length
        ? this._array.indexOf(value)
        : -1;
    let index = arrayIndex >= 0 && this._keys[arrayIndex] === key ? arrayIndex : this._keys.indexOf(key);
    if (index >= 0) {
      this._array.splice(index, 1);
      this._keys.splice(index, 1);
      this._length--;
    }
    this._dictionary.delete(key);
    return value;
  }
  getWithIndex(index) {
    return index < 0 || index >= this._length ? null : this._array[index];
  }
  getKey(index) {
    return index < 0 || index >= this._length ? null : this._keys[index];
  }
  getValueByIndex(index) {
    return index < 0 || index >= this._length ? null : this._array[index];
  }
  getKeys() {
    return this._keys.slice();
  }
  hasKey(key) {
    return this._dictionary.has(key);
  }
  getValue(key) {
    return this._dictionary.get(key);
  }
  getValues() {
    return this._array.slice();
  }
  hasValue(value) {
    return this._array.indexOf(value) > -1;
  }
  indexOf(value) {
    return this._array.indexOf(value);
  }
  concatenate(habboMap) {
    for (let key of habboMap.getKeys()) this.add(key, habboMap.getValue(key));
  }
  clone() {
    let habboMap = new HabboMap();
    habboMap.concatenate(this);
    return habboMap;
  }
  getProperty(key) {
    return this._dictionary.get(key);
  }
  setProperty(key, value) {
    this._dictionary.set(key, value);
    let index = this._keys.indexOf(key);
    if (index === -1) {
      this._array[this._length] = value;
      this._keys[this._length] = key;
      this._length++;
    } else {
      this._array.splice(index, 1, value);
    }
  }
  nextNameIndex(index) {
    return index < this._length ? index + 1 : 0;
  }
  nextName(index) {
    return String(this._keys[index - 1]);
  }
  nextValue(index) {
    return this._array[index - 1];
  }
  callProperty(name) {
    return (typeof name == "string" ? name : name.localName) === "toString" ? "HabboMap" : null;
  }
};
