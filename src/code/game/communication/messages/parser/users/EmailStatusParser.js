var EmailStatusParser = class {
  static {
    __name(this, "EmailStatusParser");
  }
  email = "";
  isVerified = false;
  allowChange = false;
  flush() {
    return true;
  }
  parse(e) {
    this.email = e.readString();
    this.isVerified = e.readBoolean();
    this.allowChange = e.readBoolean();
    return true;
  }
};
