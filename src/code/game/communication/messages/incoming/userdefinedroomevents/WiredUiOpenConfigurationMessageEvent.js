var WiredUiOpenConfigurationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUiOpenConfigurationMessageEvent");
  }
  constructor(e) {
    super(e, WiredUiFurniMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredUiFurniMessageParser });
  }
};
