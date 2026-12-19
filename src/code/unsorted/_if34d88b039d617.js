var _if34d88b039d617 = class {
  static {
    __name(this, "_if34d88b039d617");
  }
  categories = null;
  flush() {
    this.categories = null;
    return true;
  }
  parse(e) {
    this.categories = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.categories.push(new _icde653409d0f9e(e));
    return true;
  }
};
