var GuildEditorDataMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildEditorDataMessageEvent");
  }
  constructor(callback) {
    super(callback, GuildEditorDataMessageParser);
  }
  get data() {
    return this._parser.data;
  }
};
