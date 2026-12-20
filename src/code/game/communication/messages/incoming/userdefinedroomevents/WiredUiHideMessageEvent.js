var WiredUiHideMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUiHideMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredUiFurniMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredUiFurniMessageParser });
  }
};
