var VoucherRedeemOkMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "VoucherRedeemOkMessageEvent");
  }
  constructor(e) {
    super(e, VoucherRedeemOkMessageParser);
  }
  get productName() {
    return this._parser.productName;
  }
  get productDescription() {
    return this._parser.productDescription;
  }
};
