var PostQuizAnswersComposer = class {
  static {
    __name(this, "PostQuizAnswersComposer");
  }
  _data = [];
  constructor(quizCode, answers) {
    this._data.push(quizCode);
    this._data.push(answers.length);
    for (let i = 0; i < answers.length; i++) this._data.push(answers[i]);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
