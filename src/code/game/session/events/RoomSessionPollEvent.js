var RoomSessionPollEvent = class extends RoomSessionEvent {
  constructor(t, r, a) {
    super(t, r);
    this._id = a;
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
  set headline(t) {
    this._headline = t;
  }
  get summary() {
    return this._summary;
  }
  set summary(t) {
    this._summary = t;
  }
  get numQuestions() {
    return this._numQuestions;
  }
  set numQuestions(t) {
    this._numQuestions = t;
  }
  get startMessage() {
    return this._startMessage;
  }
  set startMessage(t) {
    this._startMessage = t;
  }
  get endMessage() {
    return this._endMessage;
  }
  set endMessage(t) {
    this._endMessage = t;
  }
  get questionArray() {
    return this._questionArray;
  }
  set questionArray(t) {
    this._questionArray = t;
  }
  get npsPoll() {
    return this._npsPoll;
  }
  set npsPoll(t) {
    this._npsPoll = t;
  }
};
