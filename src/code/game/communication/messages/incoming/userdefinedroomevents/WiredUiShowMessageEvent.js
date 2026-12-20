var WiredUiShowMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUiShowMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredUiDataMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredUiDataMessageParser });
  }
};
