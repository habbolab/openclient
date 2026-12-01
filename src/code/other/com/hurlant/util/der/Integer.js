var Integer = class extends BigInteger {
  static {
    __name(this, "Integer");
  }
  _type;
  _len;
  constructor(e, t, r) {
    super(r);
    this._type = e;
    this._len = t;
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
