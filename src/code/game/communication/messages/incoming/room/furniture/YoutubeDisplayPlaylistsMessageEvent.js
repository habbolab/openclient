var YoutubeDisplayPlaylistsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "YoutubeDisplayPlaylistsMessageEvent");
  }
  constructor(callback) {
    super(callback, YoutubeDisplayPlaylistsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
