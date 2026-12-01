var InClientLinkMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "InClientLinkMessageEvent");
  }
  constructor(e) {
    super(e, InClientLinkMessageParser);
  }
  get link() {
    return this._parser.link;
  }
};
