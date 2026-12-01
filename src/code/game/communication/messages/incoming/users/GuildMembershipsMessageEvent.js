var GuildMembershipsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildMembershipsMessageEvent");
  }
  constructor(e) {
    super(e, GuildMembershipsMessageParser);
  }
  get guilds() {
    return this._parser.guilds;
  }
};
