var GuildMembersMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildMembersMessageEvent");
  }
  constructor(e) {
    super(e, GuildMembersMessageParser);
  }
  get data() {
    return this._parser.data;
  }
};
