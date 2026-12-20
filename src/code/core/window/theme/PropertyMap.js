var PropertyMap = class PropertyMap {
  static {
    __name(this, "PropertyMap");
  }
  _map = new Map();
  add(key, value, type, enumeration = []) {
    this._map.set(key, new PropertyStruct(key, value, type, false, enumeration));
  }
  addBoolean(key, value) {
    this.add(key, value, PropertyStruct.BOOLEAN);
  }
  addInt(key, value) {
    this.add(key, value, PropertyStruct.INT);
  }
  addUint(key, value) {
    this.add(key, value, PropertyStruct.UINT);
  }
  addHex(key, value) {
    this.add(key, value, PropertyStruct.HEX);
  }
  addNumber(key, value) {
    this.add(key, value, PropertyStruct.NUMBER);
  }
  addString(key, value) {
    this.add(key, value, PropertyStruct.STRING);
  }
  addEnumeration(key, value, enumeration) {
    this.add(key, value, PropertyStruct.STRING, enumeration);
  }
  addArray(key, value) {
    this.add(key, value, PropertyStruct.ARRAY);
  }
  get(key) {
    return this._map.get(key) ?? new PropertyStruct(key, null, PropertyStruct.STRING);
  }
  clone() {
    let propertyMap = new PropertyMap();
    for (let [key, property] of this._map.entries()) propertyMap._map.set(key, property);
    return propertyMap;
  }
};
