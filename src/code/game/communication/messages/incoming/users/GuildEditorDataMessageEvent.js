var GuildEditorDataMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildEditorDataMessageEvent");
  }
  constructor(e) {
    super(e, GuildEditorDataMessageParser);
  }
  get data() {
    return this._parser.data;
  }
};
