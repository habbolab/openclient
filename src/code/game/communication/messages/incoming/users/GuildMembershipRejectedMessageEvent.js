var GuildMembershipRejectedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildMembershipRejectedMessageEvent");
  }
  constructor(e) {
    super(e, GuildMembershipRejectedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
