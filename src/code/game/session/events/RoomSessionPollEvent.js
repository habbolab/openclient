var RoomSessionPollEvent = class extends RoomSessionEvent {
  constructor(type, roomSession, pollId) {
    super(type, roomSession);
    this._id = pollId;
  }
  static {
    __name(this, "RoomSessionPollEvent");
  }
  static OFFER = "RSPE_POLL_OFFER";
  static ERROR = "RSPE_POLL_ERROR";
  static CONTENT = "RSPE_POLL_CONTENT";
  _headline;
  _summary;
  _numQuestions = 0;
  _startMessage = "";
  _endMessage = "";
  _questionArray = null;
  _npsPoll = false;
  get id() {
    return this._id;
  }
  get headline() {
    return this._headline;
  }
  set headline(headline) {
    this._headline = headline;
  }
  get summary() {
    return this._summary;
  }
  set summary(summary) {
    this._summary = summary;
  }
  get numQuestions() {
    return this._numQuestions;
  }
  set numQuestions(numQuestions) {
    this._numQuestions = numQuestions;
  }
  get startMessage() {
    return this._startMessage;
  }
  set startMessage(startMessage) {
    this._startMessage = startMessage;
  }
  get endMessage() {
    return this._endMessage;
  }
  set endMessage(endMessage) {
    this._endMessage = endMessage;
  }
  get questionArray() {
    return this._questionArray;
  }
  set questionArray(questionArray) {
    this._questionArray = questionArray;
  }
  get npsPoll() {
    return this._npsPoll;
  }
  set npsPoll(npsPoll) {
    this._npsPoll = npsPoll;
  }
};
