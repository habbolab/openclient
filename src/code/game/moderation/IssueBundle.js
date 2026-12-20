var IssueBundle = class {
  constructor(e, issueMessageData) {
    this._id = e;
    this._state = issueMessageData.state;
    this._pickerUserId = issueMessageData.pickerUserId;
    this._pickerName = issueMessageData.pickerUserName ?? "";
    this._reportedUserId = issueMessageData.reportedUserId;
    this._groupingId = issueMessageData.groupingId;
    this.addIssue(issueMessageData);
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
  matches(issueMessageData, t = false) {
    return !(
      this._groupingId === 0 ||
      issueMessageData.groupingId === 0 ||
      this._groupingId !== issueMessageData.groupingId ||
      this._reportedUserId !== issueMessageData.reportedUserId ||
      (!t && (this.state !== issueMessageData.state || this.pickerUserId !== issueMessageData.pickerUserId))
    );
  }
  contains(e) {
    return this._issues.getKeys().includes(e);
  }
  updateIssue(issueMessageData) {
    this.removeIssue(issueMessageData.issueId);
    this.addIssue(issueMessageData);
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
      for (let i = 0; i < this._issues.length; i++) {
        let withIndex = this._issues.getWithIndex(i);
        if (withIndex == null) continue;
        if (withIndex.reportedCategoryId > 0 && withIndex.reportedCategoryId < 100) {
          if (t == null || t.priority > withIndex.priority) {
            t = withIndex;
          }
        } else {
          if (e == null || e.priority > withIndex.priority) {
            e = withIndex;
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
  addIssue(oldestIssue) {
    this._issues.add(oldestIssue.issueId, oldestIssue);
    this._issueAgeInMilliseconds = oldestIssue.issueAgeInMilliseconds;
    if ((oldestIssue.message ?? "") !== "") {
      this._messageCount++;
    }
    if (this._oldestIssue == null || oldestIssue.issueAgeInMilliseconds > this._oldestIssue.issueAgeInMilliseconds) {
      this._oldestIssue = oldestIssue;
    }
    this._highestPriorityIssue = null;
    this.getHighestPriorityIssue();
  }
};
