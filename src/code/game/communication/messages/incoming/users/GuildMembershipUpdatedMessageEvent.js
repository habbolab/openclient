var GuildMembershipUpdatedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildMembershipUpdatedMessageEvent");
  }
  constructor(e) {
    super(e, GuildMembershipUpdatedMessageParser);
  }
  get data() {
    return this._parser.data;
  }
  get guildId() {
    return this._parser.guildId;
  }
};
