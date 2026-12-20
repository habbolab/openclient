var GetQuizQuestionsComposer = class {
  static {
    __name(this, "GetQuizQuestionsComposer");
  }
  _data = [];
  constructor(quizCode) {
    this._data.push(quizCode);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
