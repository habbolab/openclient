var VoucherRedeemErrorMessageParser = class {
  static {
    __name(this, "VoucherRedeemErrorMessageParser");
  }
  errorCode = "";
  flush() {
    this.errorCode = "";
    return true;
  }
  parse(e) {
    this.errorCode = e.readString();
    return true;
  }
};
