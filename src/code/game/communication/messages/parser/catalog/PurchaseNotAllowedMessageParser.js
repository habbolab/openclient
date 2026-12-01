var PurchaseNotAllowedMessageParser = class {
  static {
    __name(this, "PurchaseNotAllowedMessageParser");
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
