var WiredCinematicSpeechResultMessageComposer = class {
  static {
    __name(this, "WiredCinematicSpeechResultMessageComposer");
  }
  static _r0182c9d98b0586 = 0;
  static TIMEOUT = 1;
  static CANCEL = 2;
  _data;
  constructor(roomId, t, result) {
    this._data = [roomId | 0, t | 0, result | 0];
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
