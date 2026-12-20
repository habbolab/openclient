var WiredLinkOperationResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredLinkOperationResultMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredLinkOperationResultMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredLinkOperationResultMessageParser });
  }
};
