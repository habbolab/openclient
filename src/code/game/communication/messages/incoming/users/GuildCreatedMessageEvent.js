var GuildCreatedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildCreatedMessageEvent");
  }
  constructor(callback) {
    super(callback, GuildCreatedMessageParser);
  }
  get baseRoomId() {
    return this._parser.baseRoomId;
  }
  get groupId() {
    return this._parser.groupId;
  }
};
