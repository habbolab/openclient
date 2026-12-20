var StringBuffer = class StringBuffer {
  static {
    __name(this, "ByteStringBuffer");
  }
  static CHAR_CODE_GREATER_THAN = 62;
  static CHAR_CODE_LESS_THAN = 60;
  _buffer = [];
  addEscaped(e) {
    for (let i = 0; i < e.length; i++) {
      let r = e.charCodeAt(i);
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
    for (let i = 0; i < e.length; i++) this._buffer.push(e.charCodeAt(i));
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
