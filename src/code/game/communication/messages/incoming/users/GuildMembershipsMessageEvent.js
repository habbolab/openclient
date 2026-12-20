var GuildMembershipsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildMembershipsMessageEvent");
  }
  constructor(callback) {
    super(callback, GuildMembershipsMessageParser);
  }
  get guilds() {
    return this._parser.guilds;
  }
};
