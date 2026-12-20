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
  parse(wrapper) {
    this._id = wrapper.readInteger();
    this._startMessage = wrapper.readString();
    this._endMessage = wrapper.readString();
    this._numQuestions = wrapper.readInteger();
    this._questionArray = [];
    for (let i = 0; i < this._numQuestions; i++) {
      let pollQuestion = this.parseQuestion(wrapper);
      let count = wrapper.readInteger();
      for (let j = 0; j < count; j++) pollQuestion.children.push(this.parseQuestion(wrapper));
      this._questionArray.push(pollQuestion);
    }
    this._npsPoll = wrapper.readBoolean();
    return true;
  }
  parseQuestion(wrapper) {
    let pollQuestion = new PollQuestion();
    pollQuestion.questionId = wrapper.readInteger();
    pollQuestion.sortOrder = wrapper.readInteger();
    pollQuestion.questionType = wrapper.readInteger();
    pollQuestion.questionText = wrapper.readString();
    pollQuestion.questionCategory = wrapper.readInteger();
    pollQuestion.questionAnswerType = wrapper.readInteger();
    pollQuestion.questionAnswerCount = wrapper.readInteger();
    if (pollQuestion.questionType === 1 || pollQuestion.questionType === 2)
      for (let i = 0; i < pollQuestion.questionAnswerCount; i++)
        pollQuestion.questionChoices.push(
          new PollChoice(wrapper.readString(), wrapper.readString(), wrapper.readInteger()),
        );
    return pollQuestion;
  }
};
