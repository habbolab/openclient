var WiredUiSaveConfigurationResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredUiSaveConfigurationResultMessageEvent");
  }
  constructor(e) {
    super(e, WiredUiSaveConfigurationResultMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredUiSaveConfigurationResultMessageParser });
  }
};
