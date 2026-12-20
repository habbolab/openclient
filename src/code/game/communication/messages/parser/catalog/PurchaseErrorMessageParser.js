var PurchaseErrorMessageParser = class {
  static {
    __name(this, "PurchaseErrorMessageParser");
  }
  errorCode = 0;
  flush() {
    this.errorCode = 0;
    return true;
  }
  parse(wrapper) {
    this.errorCode = wrapper.readInteger();
    return true;
  }
};
