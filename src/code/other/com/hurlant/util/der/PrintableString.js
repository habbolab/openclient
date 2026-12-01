var PrintableString = class {
  static {
    __name(this, "PrintableString");
  }
  typeValue;
  lengthValue;
  stringValue = "";
  constructor(e, t) {
    this.typeValue = e;
    this.lengthValue = t;
  }
  getLength() {
    return this.lengthValue;
  }
  getString() {
    return this.stringValue;
  }
  getType() {
    return this.typeValue;
  }
  setString(e) {
    this.stringValue = e;
  }
  toDER() {
    return null;
  }
  toString() {
    return `${DER.indent}${this.stringValue}`;
  }
};
