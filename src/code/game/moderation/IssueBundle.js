var IssueBundle = class {
  constructor(e, t) {
    this._id = e;
    this._state = t.state;
    this._pickerUserId = t.pickerUserId;
    this._pickerName = t.pickerUserName ?? "";
    this._reportedUserId = t.reportedUserId;
    this._groupingId = t.groupingId;
    this.addIssue(t);
  }
  static {
    __name(this, "IssueBundle");
  }
  _issues = new HabboMap();
  _messageCount = 0;
  _issueAgeInMilliseconds = 0;
  _oldestIssue = null;
  _highestPriorityIssue = null;
  _state;
  _pickerUserId;
  _pickerName;
  _reportedUserId;
  _groupingId;
  get id() {
    return this._id;
  }
  get issues() {
    return this._issues.getValues();
  }
  get state() {
    return this._state;
  }
  get pickerUserId() {
    return this._pickerUserId;
  }
  get pickerName() {
    return this._pickerName;
  }
  get reportedUserId() {
    return this._reportedUserId;
  }
  get issueAgeInMilliseconds() {
    return this._issueAgeInMilliseconds;
  }
  matches(e, t = false) {
    return !(
      this._groupingId === 0 ||
      e.groupingId === 0 ||
      this._groupingId !== e.groupingId ||
      this._reportedUserId !== e.reportedUserId ||
      (!t && (this.state !== e.state || this.pickerUserId !== e.pickerUserId))
    );
  }
  contains(e) {
    return this._issues.getKeys().includes(e);
  }
  updateIssue(e) {
    this.removeIssue(e.issueId);
    this.addIssue(e);
  }
  removeIssue(e) {
    let t = this._issues.remove(e) ?? null;
    if (t != null) {
      if ((t.message ?? "") !== "") {
        this._messageCount--;
      }
      if (this._oldestIssue === t) {
        this._oldestIssue = null;
      }
      if (this._highestPriorityIssue === t) {
        this._highestPriorityIssue = null;
      }
    }
    return t;
  }
  get highestPriority() {
    return this.getHighestPriorityIssue()?.priority ?? 0;
  }
  getHighestPriorityIssue() {
    if (this._highestPriorityIssue == null) {
      if (this._issues.length < 1) return null;
      let e = null;
      let t = null;
      for (let r = 0; r < this._issues.length; r++) {
        let a = this._issues.getWithIndex(r);
        if (a == null) continue;
        if (a.reportedCategoryId > 0 && a.reportedCategoryId < 100) {
          if (t == null || t.priority > a.priority) {
            t = a;
          }
        } else {
          if (e == null || e.priority > a.priority) {
            e = a;
          }
        }
      }
      this._highestPriorityIssue = t ?? e;
    }
    return this._highestPriorityIssue;
  }
  getIssueCount() {
    return this._issues.length;
  }
  getIssueIds() {
    return this._issues.getKeys();
  }
  getMessageCount() {
    return this._messageCount;
  }
  getOpenTime(e) {
    let t = this._oldestIssue;
    if (t == null) {
      for (let r of this._issues.getValues())
        if (t == null || r.issueAgeInMilliseconds > t.issueAgeInMilliseconds) {
          t = r;
        }
      this._oldestIssue = t;
    }
    return t?.getOpenTime(e) ?? "";
  }
  addIssue(e) {
    this._issues.add(e.issueId, e);
    this._issueAgeInMilliseconds = e.issueAgeInMilliseconds;
    if ((e.message ?? "") !== "") {
      this._messageCount++;
    }
    if (this._oldestIssue == null || e.issueAgeInMilliseconds > this._oldestIssue.issueAgeInMilliseconds) {
      this._oldestIssue = e;
    }
    this._highestPriorityIssue = null;
    this.getHighestPriorityIssue();
  }
};
