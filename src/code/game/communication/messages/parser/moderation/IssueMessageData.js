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
  constructor(e, t, r, a, s, o, d, c, f, l, b, _, u, p, m, v) {
    this._issueId = e;
    this._state = t;
    this._categoryId = r;
    this._reportedCategoryId = a;
    this._issueAgeInMilliseconds = s;
    this._priority = o;
    this._groupingId = d;
    this._reporterUserId = c;
    this._reporterUserName = f;
    this._reportedUserId = l;
    this._reportedUserName = b;
    this._pickerUserId = _;
    this._pickerUserName = u;
    this._message = p;
    this._chatRecordId = m;
    this._patterns = v;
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
      for (let e of this._patterns) e.dispose();
      this._patterns = [];
      this._previewerDisposed = true;
    }
  }
  getOpenTime(e) {
    let t = Math.floor((this._issueAgeInMilliseconds + e - this._creationTimeInMilliseconds) / 1e3);
    let r = Math.floor(t / 60);
    let a = r % 60;
    let s = Math.floor(r / 60);
    let o = `${a < 10 ? "0" : ""}${a}`;
    return `${`${s < 10 ? "0" : ""}${s}`}:${o}`;
  }
};
