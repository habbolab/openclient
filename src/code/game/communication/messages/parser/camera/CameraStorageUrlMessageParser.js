var CameraStorageUrlMessageParser = class {
  static {
    __name(this, "CameraStorageUrlMessageParser");
  }
  url = "";
  flush() {
    this.url = "";
    return true;
  }
  parse(wrapper) {
    this.url = wrapper.readString();
    return true;
  }
};
