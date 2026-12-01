var BlockListMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BlockListMessageEvent");
  }
  constructor(e) {
    super(e, BlockListMessageParser);
  }
  get blockedUserIds() {
    return this._parser.blockedUsers;
  }
};
