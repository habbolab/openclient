var StringBuffer = class StringBuffer {
  static {
    __name(this, "ByteStringBuffer");
  }
  static CHAR_CODE_GREATER_THAN = 62;
  static CHAR_CODE_LESS_THAN = 60;
  _buffer = [];
  addEscaped(e) {
    for (let t = 0; t < e.length; t++) {
      let r = e.charCodeAt(t);
      switch (r) {
        case StringBuffer.CHAR_CODE_LESS_THAN:
          this.add("&lt;");
          continue;
        case StringBuffer.CHAR_CODE_GREATER_THAN:
          this.add("&gt;");
          continue;
        default:
          this._buffer.push(r);
          continue;
      }
    }
    return this;
  }
  add(e) {
    for (let t = 0; t < e.length; t++) this._buffer.push(e.charCodeAt(t));
    return this;
  }
  toString() {
    return String.fromCharCode(...this._buffer);
  }
  get length() {
    return this._buffer.length;
  }
  reset() {
    this._buffer = [];
  }
};
