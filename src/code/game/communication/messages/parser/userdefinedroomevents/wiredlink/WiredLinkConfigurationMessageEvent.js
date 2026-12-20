var WiredLinkConfigurationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredLinkConfigurationMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredLinkConfigurationMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredLinkConfigurationMessageParser });
  }
};
