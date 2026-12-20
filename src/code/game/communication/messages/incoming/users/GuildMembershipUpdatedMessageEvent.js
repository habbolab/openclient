var GuildMembershipUpdatedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildMembershipUpdatedMessageEvent");
  }
  constructor(callback) {
    super(callback, GuildMembershipUpdatedMessageParser);
  }
  get data() {
    return this._parser.data;
  }
  get guildId() {
    return this._parser.guildId;
  }
};
