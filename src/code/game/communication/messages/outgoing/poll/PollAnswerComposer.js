var PollAnswerComposer = class {
  static {
    __name(this, "PollAnswerComposer");
  }
  _data;
  constructor(e, t, r) {
    this._data = [e, t];
    this._data.push(r.length);
    for (let i = 0; i < r.length; i++) this._data.push(String(r[i]));
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
