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
  constructor(e, t, r, a = false, s = null) {
    this._key = e;
    this._value = t;
    this._type = r;
    this._valid = a;
    this._isStructuredType =
      r === PropertyStruct.MAP ||
      r === PropertyStruct.ARRAY ||
      r === PropertyStruct.POINT ||
      r === PropertyStruct.RECTANGLE;
    this._range = s;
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
        let r = this._value;
        let a = e;
        if (r && a && r.length === a.length) {
          t = false;
          for (let s = 0; s < a.length; s++)
            if (r[s] !== a[s]) {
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
        let e = this._value;
        return `Point(${e.x}, ${e.y})`;
      }
      case PropertyStruct.RECTANGLE: {
        let e = this._value;
        return `Rectangle(${e.x}, ${e.y}, ${e.width}, ${e.height})`;
      }
      default:
        return String(this.value);
    }
  }
  toXMLString() {
    let e = "";
    switch (this._type) {
      case PropertyStruct.MAP: {
        let t = this._value;
        e = `<var key="${this._key}">\r<value>\r<${this._type}>\r`;
        for (let r = 0; r < t.length; r++) {
          let a = t.getKey(r);
          let s = t.getWithIndex(r);
          e += `<var key="${String(a)}" value="${s}" type="${getQualifiedClassName(s)}" />\r`;
        }
        e += `</${this._type}>\r</value>\r</var>`;
        break;
      }
      case PropertyStruct.ARRAY: {
        let t = this._value;
        e = `<var key="${this._key}">\r<value>\r<${this._type}>\r`;
        for (let r = 0; r < t.length; r++)
          e += `<var key="${String(r)}" value="${t[r]}" type="${getQualifiedClassName(t[r])}" />\r`;
        e += `</${this._type}>\r</value>\r</var>`;
        break;
      }
      case PropertyStruct.POINT: {
        let t = this._value;
        e = `<var key="${this._key}">\r<value>\r<${this._type}>\r`;
        e += `<var key="x" value="${t.x}" type="${PropertyStruct.INT}" />\r`;
        e += `<var key="y" value="${t.y}" type="${PropertyStruct.INT}" />\r`;
        e += `</${this._type}>\r</value>\r</var>`;
        break;
      }
      case PropertyStruct.RECTANGLE: {
        let t = this._value;
        e = `<var key="${this._key}">\r<value>\r<${this._type}>\r`;
        e += `<var key="x" value="${t.x}" type="${PropertyStruct.INT}" />\r`;
        e += `<var key="y" value="${t.y}" type="${PropertyStruct.INT}" />\r`;
        e += `<var key="width" value="${t.width}" type="${PropertyStruct.INT}" />\r`;
        e += `<var key="height" value="${t.height}" type="${PropertyStruct.INT}" />\r`;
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
