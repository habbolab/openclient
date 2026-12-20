var SongDataEntry = class extends PlayListEntry {
  static {
    __name(this, "SongDataEntry");
  }
  _soundObject = null;
  _songData = "";
  _diskId = -1;
  get id() {
    return this._songId;
  }
  get length() {
    return this._songLength;
  }
  get name() {
    return this._songName;
  }
  get creator() {
    return this._creator;
  }
  get loaded() {
    return this._soundObject == null ? false : this._soundObject.ready;
  }
  get soundObject() {
    return this._soundObject;
  }
  get songData() {
    return this._songData;
  }
  get diskId() {
    return this._diskId;
  }
  set soundObject(soundObject) {
    this._soundObject = soundObject;
  }
  set songData(songData) {
    this._songData = songData;
  }
  set diskId(diskId) {
    this._diskId = diskId;
  }
  constructor(songId, songLength, songName, creator, soundObject) {
    super(songId, songLength, songName, creator);
    this._soundObject = soundObject;
  }
};
