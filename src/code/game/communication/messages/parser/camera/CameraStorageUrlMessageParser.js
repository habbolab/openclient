var CameraStorageUrlMessageParser = class {
  static {
    __name(this, "CameraStorageUrlMessageParser");
  }
  url = "";
  flush() {
    this.url = "";
    return true;
  }
  parse(e) {
    this.url = e.readString();
    return true;
  }
};
