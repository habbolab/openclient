var WiredFurniContextMenuMessageParser = class {
  static {
    __name(this, "WiredFurniContextMenuMessageParser");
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
    this.menu = WiredContextMenuParser._r1dc2661cafc9e2(e);
    return true;
  }
};
