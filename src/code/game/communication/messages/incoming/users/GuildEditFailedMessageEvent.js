var GuildEditFailedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildEditFailedMessageEvent");
  }
  constructor(callback) {
    super(callback, GuildEditFailedMessageParser);
  }
  get reason() {
    return this._parser.reason;
  }
};
