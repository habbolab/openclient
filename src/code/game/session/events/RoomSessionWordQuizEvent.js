var RoomSessionWordQuizEvent = class extends RoomSessionEvent {
  constructor(t, r, a = -1) {
    super(t, r);
    this._id = a;
  }
  static {
    __name(this, "RoomSessionWordQuizEvent");
  }
  static QUESTION_ANSWERED = "RWPUW_QUESTION_ANSWERED";
  static FINISHED = "RWPUW_QUESION_FINSIHED";
  static NEW_QUESTION = "RWPUW_NEW_QUESTION";
  _pollType = null;
  _pollId = -1;
  _questionId = -1;
  _duration = -1;
  _question = null;
  _userId = -1;
  _value;
  _answerCounts;
  get id() {
    return this._id;
  }
  get pollType() {
    return this._pollType;
  }
  set pollType(t) {
    this._pollType = t;
  }
  get pollId() {
    return this._pollId;
  }
  set pollId(t) {
    this._pollId = t;
  }
  get questionId() {
    return this._questionId;
  }
  set questionId(t) {
    this._questionId = t;
  }
  get duration() {
    return this._duration;
  }
  set duration(t) {
    this._duration = t;
  }
  get question() {
    return this._question;
  }
  set question(t) {
    this._question = t;
  }
  get userId() {
    return this._userId;
  }
  set userId(t) {
    this._userId = t;
  }
  get value() {
    return this._value;
  }
  set value(t) {
    this._value = t;
  }
  get answerCounts() {
    return this._answerCounts;
  }
  set answerCounts(t) {
    this._answerCounts = t;
  }
};
