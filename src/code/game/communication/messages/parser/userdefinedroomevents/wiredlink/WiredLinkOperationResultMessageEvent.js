var WiredLinkOperationResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredLinkOperationResultMessageEvent");
  }
  constructor(e) {
    super(e, WiredLinkOperationResultMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredLinkOperationResultMessageParser });
  }
};
