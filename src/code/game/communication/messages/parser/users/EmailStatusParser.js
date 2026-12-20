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
  parse(wrapper) {
    this.email = wrapper.readString();
    this.isVerified = wrapper.readBoolean();
    this.allowChange = wrapper.readBoolean();
    return true;
  }
};
