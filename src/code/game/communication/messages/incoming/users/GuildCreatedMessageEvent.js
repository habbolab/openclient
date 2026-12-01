var GuildCreatedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildCreatedMessageEvent");
  }
  constructor(e) {
    super(e, GuildCreatedMessageParser);
  }
  get baseRoomId() {
    return this._parser.baseRoomId;
  }
  get groupId() {
    return this._parser.groupId;
  }
};
