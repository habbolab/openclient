var RoomSessionWordQuizEvent = class extends RoomSessionEvent {
  constructor(type, roomSession, id = -1) {
    super(type, roomSession);
    this._id = id;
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
  set pollType(pollType) {
    this._pollType = pollType;
  }
  get pollId() {
    return this._pollId;
  }
  set pollId(pollId) {
    this._pollId = pollId;
  }
  get questionId() {
    return this._questionId;
  }
  set questionId(questionId) {
    this._questionId = questionId;
  }
  get duration() {
    return this._duration;
  }
  set duration(duration) {
    this._duration = duration;
  }
  get question() {
    return this._question;
  }
  set question(question) {
    this._question = question;
  }
  get userId() {
    return this._userId;
  }
  set userId(userId) {
    this._userId = userId;
  }
  get value() {
    return this._value;
  }
  set value(value) {
    this._value = value;
  }
  get answerCounts() {
    return this._answerCounts;
  }
  set answerCounts(answerCounts) {
    this._answerCounts = answerCounts;
  }
};
