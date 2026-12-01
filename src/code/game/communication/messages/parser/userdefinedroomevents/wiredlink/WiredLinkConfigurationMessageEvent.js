var WiredLinkConfigurationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredLinkConfigurationMessageEvent");
  }
  constructor(e) {
    super(e, WiredLinkConfigurationMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredLinkConfigurationMessageParser });
  }
};
