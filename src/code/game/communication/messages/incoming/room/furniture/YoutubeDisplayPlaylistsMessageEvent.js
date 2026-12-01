var YoutubeDisplayPlaylistsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YoutubeDisplayPlaylistsMessageEvent");
  }
  constructor(e) {
    super(e, YoutubeDisplayPlaylistsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
