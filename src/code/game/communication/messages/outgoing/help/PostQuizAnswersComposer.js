var PostQuizAnswersComposer = class {
  static {
    __name(this, "PostQuizAnswersComposer");
  }
  _data = [];
  constructor(e, t) {
    this._data.push(e);
    this._data.push(t.length);
    for (let r = 0; r < t.length; r++) this._data.push(t[r]);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
