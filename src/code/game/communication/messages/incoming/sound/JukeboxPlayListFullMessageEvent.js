var JukeboxPlayListFullMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "JukeboxPlayListFullMessageEvent");
  }
  constructor(callback) {
    super(callback, JukeboxPlayListFullMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
