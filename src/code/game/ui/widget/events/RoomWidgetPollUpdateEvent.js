var RoomWidgetPollUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(id, type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this._id = id;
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
  set summary(summary) {
    this._summary = summary;
  }
  get headline() {
    return this._headline;
  }
  set headline(headline) {
    this._headline = headline;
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
  get pollType() {
    return this._widgetPollType;
  }
  set pollType(widgetPollType) {
    this._widgetPollType = widgetPollType;
  }
  get npsPoll() {
    return this._npsPoll;
  }
  set npsPoll(npsPoll) {
    this._npsPoll = npsPoll;
  }
};
