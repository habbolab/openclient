var JukeboxSongDisksMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "JukeboxSongDisksMessageEvent");
  }
  constructor(callback) {
    super(callback, JukeboxSongDisksMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
