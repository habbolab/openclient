var PollAnswerComposer = class {
  static {
    __name(this, "PollAnswerComposer");
  }
  _data;
  constructor(e, t, r) {
    this._data = [e, t];
    this._data.push(r.length);
    for (let a = 0; a < r.length; a++) this._data.push(String(r[a]));
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
