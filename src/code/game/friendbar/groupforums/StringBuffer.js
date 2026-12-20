var StringBuffer = class StringBuffer {
  static {
    __name(this, "ByteStringBuffer");
  }
  static CHAR_CODE_GREATER_THAN = 62;
  static CHAR_CODE_LESS_THAN = 60;
  _buffer = [];
  addEscaped(text) {
    for (let i = 0; i < text.length; i++) {
      let charCode = text.charCodeAt(i);
      switch (charCode) {
        case StringBuffer.CHAR_CODE_LESS_THAN:
          this.add("&lt;");
          continue;
        case StringBuffer.CHAR_CODE_GREATER_THAN:
          this.add("&gt;");
          continue;
        default:
          this._buffer.push(charCode);
          continue;
      }
    }
    return this;
  }
  add(text) {
    for (let i = 0; i < text.length; i++) this._buffer.push(text.charCodeAt(i));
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
