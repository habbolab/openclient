var TraxSongInfoMessageParser = class {
  static {
    __name(this, "TraxSongInfoMessageParser");
  }
  _songs = [];
  get songs() {
    return this._songs;
  }
  flush() {
    this._songs = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let songId = wrapper.readInteger();
      wrapper.readString();
      let songName = wrapper.readString();
      let songData = wrapper.readString();
      let songLength = wrapper.readInteger();
      let creator = wrapper.readString();
      this._songs.push(new SongInfoEntry(songId, songLength, songName, creator, songData));
    }
    return true;
  }
};
