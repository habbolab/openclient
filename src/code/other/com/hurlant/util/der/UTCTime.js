var UTCTime = class {
  static {
    __name(this, "UTCTime");
  }
  date = null;
  typeValue;
  lengthValue;
  constructor(typeValue, lengthValue) {
    this.typeValue = typeValue;
    this.lengthValue = lengthValue;
  }
  getLength() {
    return this.lengthValue;
  }
  getType() {
    return this.typeValue;
  }
  setUTCTime(e) {
    let t = Number.parseInt(e.substring(0, 2), 10);
    t += t < 50 ? 2e3 : 1900;
    let r = Number.parseInt(e.substring(2, 4), 10);
    let a = Number.parseInt(e.substring(4, 6), 10);
    let s = Number.parseInt(e.substring(6, 8), 10);
    let o = Number.parseInt(e.substring(8, 10), 10);
    this.date = new Date(t, r - 1, a, s, o);
  }
  toDER() {
    return null;
  }
  toString() {
    return `${DER.indent}UTCTime[${this.typeValue}][${this.lengthValue}][${this.date}]`;
  }
};
