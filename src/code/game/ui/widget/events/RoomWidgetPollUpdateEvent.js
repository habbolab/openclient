var RoomWidgetPollUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a = false, s = false) {
    super(r, a, s);
    this._id = t;
  }
  static {
    __name(this, "RoomWidgetPollUpdateEvent");
  }
  static OFFER = "RWPUW_OFFER";
  static ERROR = "RWPUW_ERROR";
  static CONTENT = "RWPUW_CONTENT";
  _summary;
  _headline;
  _numQuestions = 0;
  _startMessage = "";
  _endMessage = "";
  _questionArray = null;
  _widgetPollType = "";
  _npsPoll = false;
  get id() {
    return this._id;
  }
  get summary() {
    return this._summary;
  }
  set summary(t) {
    this._summary = t;
  }
  get headline() {
    return this._headline;
  }
  set headline(t) {
    this._headline = t;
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
  get pollType() {
    return this._widgetPollType;
  }
  set pollType(t) {
    this._widgetPollType = t;
  }
  get npsPoll() {
    return this._npsPoll;
  }
  set npsPoll(t) {
    this._npsPoll = t;
  }
};
