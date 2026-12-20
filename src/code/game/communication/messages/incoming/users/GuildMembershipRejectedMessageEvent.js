var GuildMembershipRejectedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildMembershipRejectedMessageEvent");
  }
  constructor(callback) {
    super(callback, GuildMembershipRejectedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
