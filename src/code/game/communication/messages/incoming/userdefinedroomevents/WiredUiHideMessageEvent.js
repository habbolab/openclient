var WiredUiHideMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUiHideMessageEvent");
  }
  constructor(e) {
    super(e, WiredUiFurniMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredUiFurniMessageParser });
  }
};
