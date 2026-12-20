var VoucherRedeemErrorMessageParser = class {
  static {
    __name(this, "VoucherRedeemErrorMessageParser");
  }
  errorCode = "";
  flush() {
    this.errorCode = "";
    return true;
  }
  parse(wrapper) {
    this.errorCode = wrapper.readString();
    return true;
  }
};
