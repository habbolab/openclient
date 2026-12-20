var IssueMessageData = class {
  static {
    __name(this, "IssueMessageData");
  }
  static STATE_CLOSED = 3;
  static STATE_OPEN = 1;
  static STATE_PICKED = 2;
  _issueId;
  _state;
  _categoryId;
  _reportedCategoryId;
  _issueAgeInMilliseconds;
  _priority;
  _groupingId;
  _reporterUserId;
  _reporterUserName;
  _reportedUserId;
  _reportedUserName;
  _pickerUserId;
  _pickerUserName;
  _message;
  _chatRecordId;
  _patterns;
  _previewerDisposed = false;
  _creationTimeInMilliseconds;
  constructor(
    issueId,
    state,
    categoryId,
    reportedCategoryId,
    issueAgeInMilliseconds,
    priority,
    groupingId,
    reporterUserId,
    reporterUserName,
    reportedUserId,
    reportedUserName,
    pickerUserId,
    pickerUserName,
    message,
    chatRecordId,
    patterns,
  ) {
    this._issueId = issueId;
    this._state = state;
    this._categoryId = categoryId;
    this._reportedCategoryId = reportedCategoryId;
    this._issueAgeInMilliseconds = issueAgeInMilliseconds;
    this._priority = priority;
    this._groupingId = groupingId;
    this._reporterUserId = reporterUserId;
    this._reporterUserName = reporterUserName;
    this._reportedUserId = reportedUserId;
    this._reportedUserName = reportedUserName;
    this._pickerUserId = pickerUserId;
    this._pickerUserName = pickerUserName;
    this._message = message;
    this._chatRecordId = chatRecordId;
    this._patterns = patterns;
    this._creationTimeInMilliseconds = getTimer();
  }
  get issueId() {
    return this._issueId;
  }
  get state() {
    return this._state;
  }
  get categoryId() {
    return this._categoryId;
  }
  get reportedCategoryId() {
    return this._reportedCategoryId;
  }
  get issueAgeInMilliseconds() {
    return this._issueAgeInMilliseconds;
  }
  get priority() {
    return this._priority;
  }
  get groupingId() {
    return this._groupingId;
  }
  get reporterUserId() {
    return this._reporterUserId;
  }
  get reporterUserName() {
    return this._reporterUserName;
  }
  get reportedUserId() {
    return this._reportedUserId;
  }
  get reportedUserName() {
    return this._reportedUserName;
  }
  get pickerUserId() {
    return this._pickerUserId;
  }
  get pickerUserName() {
    return this._pickerUserName;
  }
  get message() {
    return this._message;
  }
  get chatRecordId() {
    return this._chatRecordId;
  }
  get patterns() {
    return this._patterns;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  dispose() {
    if (!this.disposed) {
      for (let pattern of this._patterns) pattern.dispose();
      this._patterns = [];
      this._previewerDisposed = true;
    }
  }
  getOpenTime(currentTimeInMilliseconds) {
    let totalSeconds = Math.floor(
      (this._issueAgeInMilliseconds + currentTimeInMilliseconds - this._creationTimeInMilliseconds) / 1e3,
    );
    let totalMinutes = Math.floor(totalSeconds / 60);
    let minutes = totalMinutes % 60;
    let hours = Math.floor(totalMinutes / 60);
    let minutesText = `${minutes < 10 ? "0" : ""}${minutes}`;
    return `${`${hours < 10 ? "0" : ""}${hours}`}:${minutesText}`;
  }
};
