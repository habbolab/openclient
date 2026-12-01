var VoucherRedeemErrorMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "VoucherRedeemErrorMessageEvent");
  }
  constructor(e) {
    super(e, VoucherRedeemErrorMessageParser);
  }
  get errorCode() {
    return this._parser.errorCode;
  }
};
