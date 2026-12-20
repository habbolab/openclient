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
  withNameSpace(nameSpace) {
    return new PropertyStruct(`${nameSpace}:${this._key}`, this._value, this._type, this._valid, this._range);
  }
  withoutNameSpace() {
    return new PropertyStruct(this._key.replace(/.*:/, ""), this._value, this._type, this._valid, this._range);
  }
  withValue(newValue) {
    let changed = true;
    switch (this._type) {
      case PropertyStruct.UINT:
      case PropertyStruct.HEX:
        changed = Number(this._value) >>> 0 !== Number(newValue) >>> 0;
        break;
      case PropertyStruct.INT:
        changed = (Number(this._value) | 0) !== (Number(newValue) | 0);
        break;
      case PropertyStruct.NUMBER:
        changed = Number(this._value) !== Number(newValue);
        break;
      case PropertyStruct.BOOLEAN:
        changed = !!this._value != !!newValue;
        break;
      case PropertyStruct.STRING:
        changed = String(this._value) !== String(newValue);
        break;
      case PropertyStruct.ARRAY: {
        let value = this._value;
        let newArray = newValue;
        if (value && newArray && value.length === newArray.length) {
          changed = false;
          for (let i = 0; i < newArray.length; i++)
            if (value[i] !== newArray[i]) {
              changed = true;
              break;
            }
        }
        break;
      }
    }
    return changed ? new PropertyStruct(this._key, newValue, this.type, true, this._range) : this;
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
    let xml = "";
    switch (this._type) {
      case PropertyStruct.MAP: {
        let value = this._value;
        xml = `<var key="${this._key}">\r<value>\r<${this._type}>\r`;
        for (let i = 0; i < value.length; i++) {
          let key = value.getKey(i);
          let withIndex = value.getWithIndex(i);
          xml += `<var key="${String(key)}" value="${withIndex}" type="${getQualifiedClassName(withIndex)}" />\r`;
        }
        xml += `</${this._type}>\r</value>\r</var>`;
        break;
      }
      case PropertyStruct.ARRAY: {
        let value = this._value;
        xml = `<var key="${this._key}">\r<value>\r<${this._type}>\r`;
        for (let i = 0; i < value.length; i++)
          xml += `<var key="${String(i)}" value="${value[i]}" type="${getQualifiedClassName(value[i])}" />\r`;
        xml += `</${this._type}>\r</value>\r</var>`;
        break;
      }
      case PropertyStruct.POINT: {
        let value = this._value;
        xml = `<var key="${this._key}">\r<value>\r<${this._type}>\r`;
        xml += `<var key="x" value="${value.x}" type="${PropertyStruct.INT}" />\r`;
        xml += `<var key="y" value="${value.y}" type="${PropertyStruct.INT}" />\r`;
        xml += `</${this._type}>\r</value>\r</var>`;
        break;
      }
      case PropertyStruct.RECTANGLE: {
        let value = this._value;
        xml = `<var key="${this._key}">\r<value>\r<${this._type}>\r`;
        xml += `<var key="x" value="${value.x}" type="${PropertyStruct.INT}" />\r`;
        xml += `<var key="y" value="${value.y}" type="${PropertyStruct.INT}" />\r`;
        xml += `<var key="width" value="${value.width}" type="${PropertyStruct.INT}" />\r`;
        xml += `<var key="height" value="${value.height}" type="${PropertyStruct.INT}" />\r`;
        xml += `</${this._type}>\r</value>\r</var>`;
        break;
      }
      case PropertyStruct.HEX:
        xml = `<var key="${this._key}" value="0x${(Number(this._value) >>> 0).toString(16)}" type="${this._type}" />`;
        break;
      default:
        xml = `<var key="${this._key}" value="${this._value}" type="${this._type}" />`;
        break;
    }
    return xml;
  }
};
