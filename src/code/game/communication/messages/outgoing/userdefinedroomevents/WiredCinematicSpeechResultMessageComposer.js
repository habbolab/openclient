var WiredCinematicSpeechResultMessageComposer = class {
  static {
    __name(this, "WiredCinematicSpeechResultMessageComposer");
  }
  static _r0182c9d98b0586 = 0;
  static TIMEOUT = 1;
  static CANCEL = 2;
  _data;
  constructor(e, t, r) {
    this._data = [e | 0, t | 0, r | 0];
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
