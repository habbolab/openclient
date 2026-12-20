var WiredUiConfigurationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUiConfigurationMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredUiDataMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredUiDataMessageParser });
  }
};
