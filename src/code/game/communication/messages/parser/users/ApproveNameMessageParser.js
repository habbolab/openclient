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
  parse(e) {
    this.result = e.readInteger();
    this.nameValidationInfo = e.readString();
    return true;
  }
};
