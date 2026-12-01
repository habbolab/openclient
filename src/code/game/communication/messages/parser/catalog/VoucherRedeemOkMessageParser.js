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
  parse(e) {
    this.productDescription = e.readString();
    this.productName = e.readString();
    return true;
  }
};
