var _i62b044a460d7b9 = class {
  static {
    __name(this, "_i62b044a460d7b9");
  }
  resultCode = 0;
  mode = 0;
  flush() {
    this.resultCode = 0;
    this.mode = 0;
    return true;
  }
  parse(e) {
    this.resultCode = e.readInteger();
    this.mode = e.readInteger();
    return true;
  }
};
