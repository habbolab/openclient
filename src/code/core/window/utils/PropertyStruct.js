var PropertyStruct = class PropertyStruct {
  static {
    __name(this, "PropertyStruct");
  }
  static ARRAY = "Array";
  static BOOLEAN = "Boolean";
  static HEX = "hex";
  static INT = "int";
  static MAP = "Map";
  static NUMBER = "Number";
  static POINT = "Point";
  static RECTANGLE = "Rectangle";
  static STRING = "String";
  static UINT = "uint";
  _key;
  _value;
  _type;
  _valid;
  _isStructuredType;
  _range;
  constructor(key, value, type, valid = false, range = null) {
    this._key = key;
    this._value = value;
    this._type = type;
    this._valid = valid;
    this._isStructuredType =
      type === PropertyStruct.MAP ||
      type === PropertyStruct.ARRAY ||
      type === PropertyStruct.POINT ||
      type === PropertyStruct.RECTANGLE;
    this._range = range;
  }
  get key() {
    return this._key;
  }
  get value() {
    return this._value;
  }
  get type() {
    return this._type;
  }
  get valid() {
    return this._valid;
  }
  get range() {
    return this._range;
  }
  withNameSpace(e) {
    return new PropertyStruct(`${e}:${this._key}`, this._value, this._type, this._valid, this._range);
  }
  withoutNameSpace() {
    return new PropertyStruct(this._key.replace(/.*:/, ""), this._value, this._type, this._valid, this._range);
  }
  withValue(e) {
    let t = true;
    switch (this._type) {
      case PropertyStruct.UINT:
      case PropertyStruct.HEX:
        t = Number(this._value) >>> 0 !== Number(e) >>> 0;
        break;
      case PropertyStruct.INT:
        t = (Number(this._value) | 0) !== (Number(e) | 0);
        break;
      case PropertyStruct.NUMBER:
        t = Number(this._value) !== Number(e);
        break;
      case PropertyStruct.BOOLEAN:
        t = !!this._value != !!e;
        break;
      case PropertyStruct.STRING:
        t = String(this._value) !== String(e);
        break;
      case PropertyStruct.ARRAY: {
        let value = this._value;
        let a = e;
        if (value && a && value.length === a.length) {
          t = false;
          for (let i = 0; i < a.length; i++)
            if (value[i] !== a[i]) {
              t = true;
              break;
            }
        }
        break;
      }
    }
    return t ? new PropertyStruct(this._key, e, this.type, true, this._range) : this;
  }
  toString() {
    switch (this._type) {
      case PropertyStruct.HEX:
        return `0x${(Number(this._value) >>> 0).toString(16)}`;
      case PropertyStruct.BOOLEAN:
        return this._value ? "true" : "false";
      case PropertyStruct.POINT: {
        let value = this._value;
        return `Point(${value.x}, ${value.y})`;
      }
      case PropertyStruct.RECTANGLE: {
        let value = this._value;
        return `Rectangle(${value.x}, ${value.y}, ${value.width}, ${value.height})`;
      }
      default:
        return String(this.value);
    }
  }
  toXMLString() {
    let e = "";
    switch (this._type) {
      case PropertyStruct.MAP: {
        let value = this._value;
        e = `<var key="${this._key}">\r<value>\r<${this._type}>\r`;
        for (let i = 0; i < value.length; i++) {
          let key = value.getKey(i);
          let withIndex = value.getWithIndex(i);
          e += `<var key="${String(key)}" value="${withIndex}" type="${getQualifiedClassName(withIndex)}" />\r`;
        }
        e += `</${this._type}>\r</value>\r</var>`;
        break;
      }
      case PropertyStruct.ARRAY: {
        let value = this._value;
        e = `<var key="${this._key}">\r<value>\r<${this._type}>\r`;
        for (let i = 0; i < value.length; i++)
          e += `<var key="${String(i)}" value="${value[i]}" type="${getQualifiedClassName(value[i])}" />\r`;
        e += `</${this._type}>\r</value>\r</var>`;
        break;
      }
      case PropertyStruct.POINT: {
        let value = this._value;
        e = `<var key="${this._key}">\r<value>\r<${this._type}>\r`;
        e += `<var key="x" value="${value.x}" type="${PropertyStruct.INT}" />\r`;
        e += `<var key="y" value="${value.y}" type="${PropertyStruct.INT}" />\r`;
        e += `</${this._type}>\r</value>\r</var>`;
        break;
      }
      case PropertyStruct.RECTANGLE: {
        let value = this._value;
        e = `<var key="${this._key}">\r<value>\r<${this._type}>\r`;
        e += `<var key="x" value="${value.x}" type="${PropertyStruct.INT}" />\r`;
        e += `<var key="y" value="${value.y}" type="${PropertyStruct.INT}" />\r`;
        e += `<var key="width" value="${value.width}" type="${PropertyStruct.INT}" />\r`;
        e += `<var key="height" value="${value.height}" type="${PropertyStruct.INT}" />\r`;
        e += `</${this._type}>\r</value>\r</var>`;
        break;
      }
      case PropertyStruct.HEX:
        e = `<var key="${this._key}" value="0x${(Number(this._value) >>> 0).toString(16)}" type="${this._type}" />`;
        break;
      default:
        e = `<var key="${this._key}" value="${this._value}" type="${this._type}" />`;
        break;
    }
    return e;
  }
};
