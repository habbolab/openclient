var JukeboxSongDisksMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "JukeboxSongDisksMessageEvent");
  }
  constructor(e) {
    super(e, JukeboxSongDisksMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
