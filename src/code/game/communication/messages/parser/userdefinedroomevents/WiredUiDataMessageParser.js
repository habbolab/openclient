var WiredUiDataMessageParser = class {
  static {
    __name(this, "WiredUiDataMessageParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(wrapper) {
    this.data = new WiredUIConfiguration();
    this.data.readFrom(wrapper);
    return true;
  }
};
