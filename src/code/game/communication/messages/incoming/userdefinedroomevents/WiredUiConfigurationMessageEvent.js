var WiredUiConfigurationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUiConfigurationMessageEvent");
  }
  constructor(e) {
    super(e, WiredUiDataMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredUiDataMessageParser });
  }
};
