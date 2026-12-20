var QuestionParser = class {
  static {
    __name(this, "QuestionParser");
  }
  _pollType = null;
  _pollId = -1;
  _questionId = -1;
  _duration = -1;
  _question = null;
  get pollType() {
    return this._pollType;
  }
  get pollId() {
    return this._pollId;
  }
  get questionId() {
    return this._questionId;
  }
  get duration() {
    return this._duration;
  }
  get question() {
    return this._question;
  }
  flush() {
    this._pollType = null;
    this._pollId = -1;
    this._questionId = -1;
    this._duration = -1;
    this._question = null;
    return true;
  }
  parse(wrapper) {
    this._pollType = wrapper.readString();
    this._pollId = wrapper.readInteger();
    this._questionId = wrapper.readInteger();
    this._duration = wrapper.readInteger();
    this._question = new Map();
    this._question.set("id", wrapper.readInteger());
    this._question.set("number", wrapper.readInteger());
    this._question.set("type", wrapper.readInteger());
    this._question.set("content", wrapper.readString());
    let questionType = this._question.get("type");
    if (questionType === 1 || questionType === 2) {
      this._question.set("selection_min", wrapper.readInteger());
      let selectionCount = wrapper.readInteger();
      let selections = [];
      let selectionValues = [];
      this._question.set("selections", selections);
      this._question.set("selection_values", selectionValues);
      this._question.set("selection_count", selectionCount);
      this._question.set("selection_max", selectionCount);
      for (let i = 0; i < selectionCount; i++) {
        selectionValues.push(wrapper.readString());
        selections.push(wrapper.readString());
      }
    }
    return true;
  }
};
