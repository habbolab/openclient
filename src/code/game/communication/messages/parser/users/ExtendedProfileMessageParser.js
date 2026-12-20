var ExtendedProfileMessageParser = class {
  static {
    __name(this, "ExtendedProfileMessageParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(wrapper) {
    this.data = new ExtendedProfileData(wrapper);
    return true;
  }
};
