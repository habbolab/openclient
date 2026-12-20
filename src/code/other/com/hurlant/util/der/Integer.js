var Integer = class extends BigInteger {
  static {
    __name(this, "Integer");
  }
  _type;
  _len;
  constructor(type, len, r) {
    super(r);
    this._type = type;
    this._len = len;
  }
  getLength() {
    return this._len;
  }
  getType() {
    return this._type;
  }
  toString(e = 0) {
    return `Integer[${this._type}][${this._len}][${super.toString(16)}]`;
  }
  toDER() {
    return null;
  }
};
