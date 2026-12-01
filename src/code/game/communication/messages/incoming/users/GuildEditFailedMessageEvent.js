var GuildEditFailedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildEditFailedMessageEvent");
  }
  constructor(e) {
    super(e, GuildEditFailedMessageParser);
  }
  get reason() {
    return this._parser.reason;
  }
};
