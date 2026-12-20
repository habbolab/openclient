var PlayListSongAddedMessageParser = class {
  static {
    __name(this, "PlayListSongAddedMessageParser");
  }
  _entry = null;
  get entry() {
    return this._entry;
  }
  flush() {
    this._entry = null;
    return true;
  }
  parse(wrapper) {
    let songId = wrapper.readInteger();
    let songLength = wrapper.readInteger();
    let songName = wrapper.readString();
    let creator = wrapper.readString();
    this._entry = new PlayListEntry(songId, songLength, songName, creator);
    return true;
  }
};
