var ByteString = class extends ByteArray {
  static {
    __name(this, "ByteString");
  }
  _typeTag;
  _derLength;
  constructor(e = 4, t = 0) {
    super();
    this._typeTag = e >>> 0;
    this._derLength = t >>> 0;
  }
  getLength() {
    return this._derLength;
  }
  getType() {
    return this._typeTag;
  }
  toDER() {
    return DER.wrapDER(this._typeTag, this);
  }
  toString() {
    return `${DER.indent}ByteString[${this._typeTag}][${this._derLength}][${Hex.fromArray(this)}]`;
  }
};
