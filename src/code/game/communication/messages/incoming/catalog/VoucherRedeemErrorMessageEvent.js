var VoucherRedeemErrorMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "VoucherRedeemErrorMessageEvent");
  }
  constructor(callback) {
    super(callback, VoucherRedeemErrorMessageParser);
  }
  get errorCode() {
    return this._parser.errorCode;
  }
};
