var ExtendedProfileMessageParser = class {
  static {
    __name(this, "ExtendedProfileMessageParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(e) {
    this.data = new ExtendedProfileData(e);
    return true;
  }
};
