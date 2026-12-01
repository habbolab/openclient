var GuildEditInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildEditInfoMessageEvent");
  }
  constructor(e) {
    super(e, GuildEditInfoMessageParser);
  }
  get data() {
    return this._parser.data;
  }
};
