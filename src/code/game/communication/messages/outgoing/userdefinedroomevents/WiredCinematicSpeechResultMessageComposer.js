var WiredCinematicSpeechResultMessageComposer = class {
  static {
    __name(this, "WiredCinematicSpeechResultMessageComposer");
  }
  static SPEECH_COMPLETED = 0;
  static TIMEOUT = 1;
  static CANCEL = 2;
  _data;
  constructor(roomId, speechId, result) {
    this._data = [roomId | 0, speechId | 0, result | 0];
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
  get disposed() {
    return this._data === null;
  }
};
