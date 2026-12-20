var PollAnswerComposer = class {
  static {
    __name(this, "PollAnswerComposer");
  }
  _data;
  constructor(pollId, questionId, answers) {
    this._data = [pollId, questionId];
    this._data.push(answers.length);
    for (let i = 0; i < answers.length; i++) this._data.push(String(answers[i]));
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
