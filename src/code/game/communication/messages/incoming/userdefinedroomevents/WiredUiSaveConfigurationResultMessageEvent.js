var WiredUiSaveConfigurationResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUiSaveConfigurationResultMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredUiSaveConfigurationResultMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredUiSaveConfigurationResultMessageParser });
  }
};
