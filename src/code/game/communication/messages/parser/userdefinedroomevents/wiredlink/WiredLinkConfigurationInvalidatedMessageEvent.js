var WiredLinkConfigurationInvalidatedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredLinkConfigurationInvalidatedMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredLinkConfigurationInvalidatedMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredLinkConfigurationInvalidatedMessageParser });
  }
};
