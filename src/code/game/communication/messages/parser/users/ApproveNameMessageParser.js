var ApproveNameMessageParser = class {
  static {
    __name(this, "ApproveNameMessageParser");
  }
  result = -1;
  nameValidationInfo = null;
  flush() {
    this.result = -1;
    this.nameValidationInfo = null;
    return true;
  }
  parse(wrapper) {
    this.result = wrapper.readInteger();
    this.nameValidationInfo = wrapper.readString();
    return true;
  }
};
