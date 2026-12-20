var GuildCreationInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildCreationInfoMessageEvent");
  }
  constructor(callback) {
    super(callback, GuildCreationInfoMessageParser);
  }
  get data() {
    return this._parser.data;
  }
};
