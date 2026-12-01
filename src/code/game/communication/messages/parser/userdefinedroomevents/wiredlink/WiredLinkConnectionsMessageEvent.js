var WiredLinkConnectionsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredLinkConnectionsMessageEvent");
  }
  constructor(e) {
    super(e, WiredLinkConnectionsMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredLinkConnectionsMessageParser });
  }
};
