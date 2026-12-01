var GuildCreationInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildCreationInfoMessageEvent");
  }
  constructor(e) {
    super(e, GuildCreationInfoMessageParser);
  }
  get data() {
    return this._parser.data;
  }
};
