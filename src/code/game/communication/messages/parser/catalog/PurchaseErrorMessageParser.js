var PurchaseErrorMessageParser = class {
  static {
    __name(this, "PurchaseErrorMessageParser");
  }
  errorCode = 0;
  flush() {
    this.errorCode = 0;
    return true;
  }
  parse(e) {
    this.errorCode = e.readInteger();
    return true;
  }
};
