var VoucherRedeemOkMessageParser = class {
  static {
    __name(this, "VoucherRedeemOkMessageParser");
  }
  productName = "";
  productDescription = "";
  flush() {
    this.productDescription = "";
    this.productName = "";
    return true;
  }
  parse(wrapper) {
    this.productDescription = wrapper.readString();
    this.productName = wrapper.readString();
    return true;
  }
};
