var IssueBundle = class {
  constructor(id, issueMessageData) {
    this._id = id;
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
  matches(issueMessageData, ignoreStateAndPicker = false) {
    return !(
      this._groupingId === 0 ||
      issueMessageData.groupingId === 0 ||
      this._groupingId !== issueMessageData.groupingId ||
      this._reportedUserId !== issueMessageData.reportedUserId ||
      (!ignoreStateAndPicker &&
        (this.state !== issueMessageData.state || this.pickerUserId !== issueMessageData.pickerUserId))
    );
  }
  contains(issueId) {
    return this._issues.getKeys().includes(issueId);
  }
  updateIssue(issueMessageData) {
    this.removeIssue(issueMessageData.issueId);
    this.addIssue(issueMessageData);
  }
  removeIssue(issueId) {
    let issue = this._issues.remove(issueId) ?? null;
    if (issue != null) {
      if ((issue.message ?? "") !== "") {
        this._messageCount--;
      }
      if (this._oldestIssue === issue) {
        this._oldestIssue = null;
      }
      if (this._highestPriorityIssue === issue) {
        this._highestPriorityIssue = null;
      }
    }
    return issue;
  }
  get highestPriority() {
    return this.getHighestPriorityIssue()?.priority ?? 0;
  }
  getHighestPriorityIssue() {
    if (this._highestPriorityIssue == null) {
      if (this._issues.length < 1) return null;
      let bestOtherIssue = null;
      let bestCategorizedIssue = null;
      for (let i = 0; i < this._issues.length; i++) {
        let withIndex = this._issues.getWithIndex(i);
        if (withIndex == null) continue;
        if (withIndex.reportedCategoryId > 0 && withIndex.reportedCategoryId < 100) {
          if (bestCategorizedIssue == null || bestCategorizedIssue.priority > withIndex.priority) {
            bestCategorizedIssue = withIndex;
          }
        } else {
          if (bestOtherIssue == null || bestOtherIssue.priority > withIndex.priority) {
            bestOtherIssue = withIndex;
          }
        }
      }
      this._highestPriorityIssue = bestCategorizedIssue ?? bestOtherIssue;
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
  getOpenTime(now) {
    let oldestIssue = this._oldestIssue;
    if (oldestIssue == null) {
      for (let issue of this._issues.getValues())
        if (oldestIssue == null || issue.issueAgeInMilliseconds > oldestIssue.issueAgeInMilliseconds) {
          oldestIssue = issue;
        }
      this._oldestIssue = oldestIssue;
    }
    return oldestIssue?.getOpenTime(now) ?? "";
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
