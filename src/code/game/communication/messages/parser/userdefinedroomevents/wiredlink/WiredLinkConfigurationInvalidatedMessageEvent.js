var WiredLinkConfigurationInvalidatedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredLinkConfigurationInvalidatedMessageEvent");
  }
  constructor(e) {
    super(e, WiredLinkConfigurationInvalidatedMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredLinkConfigurationInvalidatedMessageParser });
  }
};
