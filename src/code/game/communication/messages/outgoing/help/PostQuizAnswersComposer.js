var PostQuizAnswersComposer = class {
  static {
    __name(this, "PostQuizAnswersComposer");
  }
  _data = [];
  constructor(e, t) {
    this._data.push(e);
    this._data.push(t.length);
    for (let i = 0; i < t.length; i++) this._data.push(t[i]);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
