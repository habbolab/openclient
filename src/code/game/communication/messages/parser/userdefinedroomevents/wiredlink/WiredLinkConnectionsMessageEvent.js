var WiredLinkConnectionsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredLinkConnectionsMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredLinkConnectionsMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: WiredLinkConnectionsMessageParser });
  }
};
