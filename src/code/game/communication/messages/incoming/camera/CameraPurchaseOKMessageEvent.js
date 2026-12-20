var CameraPurchaseOKMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CameraPurchaseOKMessageEvent");
  }
  constructor(callback) {
    super(callback, CameraPurchaseOKMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
