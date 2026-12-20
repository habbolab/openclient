var GuildMemberMgmtFailedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildMemberMgmtFailedMessageEvent");
  }
  constructor(callback) {
    super(callback, GuildMemberMgmtFailedMessageParser);
  }
  get reason() {
    return this._parser.reason;
  }
  get guildId() {
    return this._parser.guildId;
  }
};
