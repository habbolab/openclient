var GetQuizQuestionsComposer = class {
  static {
    __name(this, "GetQuizQuestionsComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(e);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
