var CameraPurchaseOKMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CameraPurchaseOKMessageEvent");
  }
  constructor(e) {
    super(e, CameraPurchaseOKMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
