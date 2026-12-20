var GuildMemberFurniCountInHQMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildMemberFurniCountInHQMessageEvent");
  }
  constructor(callback) {
    super(callback, GuildMemberFurniCountInHQMessageParser);
  }
  userId() {
    return this._parser.userId;
  }
  furniCount() {
    return this._parser.furniCount;
  }
};
