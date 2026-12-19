var _i52566bc4e5f69f = class {
  static {
    __name(this, "_i52566bc4e5f69f");
  }
  id = 0;
  menu = null;
  flush() {
    this.id = 0;
    this.menu = null;
    return true;
  }
  parse(e) {
    this.id = e.readInteger();
    this.menu = _i9c6dc5fe9cfe2d._r1dc2661cafc9e2(e);
    return true;
  }
};
