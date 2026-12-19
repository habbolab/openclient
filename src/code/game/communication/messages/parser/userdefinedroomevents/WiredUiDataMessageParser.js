var WiredUiDataMessageParser = class {
  static {
    __name(this, "WiredUiDataMessageParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(e) {
    this.data = new WiredUIConfiguration();
    this.data.readFrom(e);
    return true;
  }
};
