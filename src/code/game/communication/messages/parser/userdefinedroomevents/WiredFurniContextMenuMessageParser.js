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
  parse(wrapper) {
    this.id = wrapper.readInteger();
    this.menu = WiredContextMenuParser._r1dc2661cafc9e2(wrapper);
    return true;
  }
};
