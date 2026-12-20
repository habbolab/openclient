var GuildMembersMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildMembersMessageEvent");
  }
  constructor(callback) {
    super(callback, GuildMembersMessageParser);
  }
  get data() {
    return this._parser.data;
  }
};
