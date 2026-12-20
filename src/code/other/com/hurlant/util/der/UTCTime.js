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
  setUTCTime(text) {
    let year = Number.parseInt(text.substring(0, 2), 10);
    year += year < 50 ? 2e3 : 1900;
    let month = Number.parseInt(text.substring(2, 4), 10);
    let day = Number.parseInt(text.substring(4, 6), 10);
    let hour = Number.parseInt(text.substring(6, 8), 10);
    let minute = Number.parseInt(text.substring(8, 10), 10);
    this.date = new Date(year, month - 1, day, hour, minute);
  }
  toDER() {
    return null;
  }
  toString() {
    return `${DER.indent}UTCTime[${this.typeValue}][${this.lengthValue}][${this.date}]`;
  }
};
