var PrintableString = class {
  static {
    __name(this, "PrintableString");
  }
  typeValue;
  lengthValue;
  stringValue = "";
  constructor(typeValue, lengthValue) {
    this.typeValue = typeValue;
    this.lengthValue = lengthValue;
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
  setString(stringValue) {
    this.stringValue = stringValue;
  }
  toDER() {
    return null;
  }
  toString() {
    return `${DER.indent}${this.stringValue}`;
  }
};
