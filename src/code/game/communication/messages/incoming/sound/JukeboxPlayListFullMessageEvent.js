var JukeboxPlayListFullMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "JukeboxPlayListFullMessageEvent");
  }
  constructor(e) {
    super(e, JukeboxPlayListFullMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
