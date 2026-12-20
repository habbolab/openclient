var PropertyMap = class PropertyMap {
  static {
    __name(this, "PropertyMap");
  }
  _map = new Map();
  add(e, t, r, a = []) {
    this._map.set(e, new PropertyStruct(e, t, r, false, a));
  }
  addBoolean(e, t) {
    this.add(e, t, PropertyStruct.BOOLEAN);
  }
  addInt(e, t) {
    this.add(e, t, PropertyStruct.INT);
  }
  addUint(e, t) {
    this.add(e, t, PropertyStruct.UINT);
  }
  addHex(e, t) {
    this.add(e, t, PropertyStruct.HEX);
  }
  addNumber(e, t) {
    this.add(e, t, PropertyStruct.NUMBER);
  }
  addString(e, t) {
    this.add(e, t, PropertyStruct.STRING);
  }
  addEnumeration(e, t, r) {
    this.add(e, t, PropertyStruct.STRING, r);
  }
  addArray(e, t) {
    this.add(e, t, PropertyStruct.ARRAY);
  }
  get(e) {
    return this._map.get(e) ?? new PropertyStruct(e, null, PropertyStruct.STRING);
  }
  clone() {
    let propertyMap = new PropertyMap();
    for (let [t, r] of this._map.entries()) propertyMap._map.set(t, r);
    return propertyMap;
  }
};
