var GuildEditInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildEditInfoMessageEvent");
  }
  constructor(callback) {
    super(callback, GuildEditInfoMessageParser);
  }
  get data() {
    return this._parser.data;
  }
};
