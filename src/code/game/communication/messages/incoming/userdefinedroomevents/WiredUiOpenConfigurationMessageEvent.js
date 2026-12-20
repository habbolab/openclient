var WiredUiOpenConfigurationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUiOpenConfigurationMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredUiFurniMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredUiFurniMessageParser });
  }
};
