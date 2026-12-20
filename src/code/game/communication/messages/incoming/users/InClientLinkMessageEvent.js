var InClientLinkMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "InClientLinkMessageEvent");
  }
  constructor(callback) {
    super(callback, InClientLinkMessageParser);
  }
  get link() {
    return this._parser.link;
  }
};
