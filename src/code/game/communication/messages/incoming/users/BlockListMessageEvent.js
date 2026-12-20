var BlockListMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BlockListMessageEvent");
  }
  constructor(callback) {
    super(callback, BlockListMessageParser);
  }
  get blockedUserIds() {
    return this._parser.blockedUsers;
  }
};
