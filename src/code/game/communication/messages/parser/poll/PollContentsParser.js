var PollContentsParser = class {
  static {
    __name(this, "PollContentsParser");
  }
  _id = -1;
  _startMessage = "";
  _endMessage = "";
  _numQuestions = 0;
  _questionArray = null;
  _npsPoll = false;
  get id() {
    return this._id;
  }
  get startMessage() {
    return this._startMessage;
  }
  get endMessage() {
    return this._endMessage;
  }
  get numQuestions() {
    return this._numQuestions;
  }
  get questionArray() {
    return this._questionArray;
  }
  get npsPoll() {
    return this._npsPoll;
  }
  flush() {
    this._id = -1;
    this._startMessage = "";
    this._endMessage = "";
    this._numQuestions = 0;
    this._questionArray = null;
    return true;
  }
  parse(e) {
    this._id = e.readInteger();
    this._startMessage = e.readString();
    this._endMessage = e.readString();
    this._numQuestions = e.readInteger();
    this._questionArray = [];
    for (let t = 0; t < this._numQuestions; t++) {
      let r = this.parseQuestion(e);
      let a = e.readInteger();
      for (let s = 0; s < a; s++) r.children.push(this.parseQuestion(e));
      this._questionArray.push(r);
    }
    this._npsPoll = e.readBoolean();
    return true;
  }
  parseQuestion(e) {
    let t = new PollQuestion();
    t.questionId = e.readInteger();
    t.sortOrder = e.readInteger();
    t.questionType = e.readInteger();
    t.questionText = e.readString();
    t.questionCategory = e.readInteger();
    t.questionAnswerType = e.readInteger();
    t.questionAnswerCount = e.readInteger();
    if (t.questionType === 1 || t.questionType === 2)
      for (let r = 0; r < t.questionAnswerCount; r++)
        t.questionChoices.push(new PollChoice(e.readString(), e.readString(), e.readInteger()));
    return t;
  }
};
