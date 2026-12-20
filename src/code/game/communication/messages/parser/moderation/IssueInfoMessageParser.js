var IssueInfoMessageParser = class {
  static {
    __name(this, "IssueInfoMessageParser");
  }
  _issueData = null;
  get issueData() {
    return this._issueData;
  }
  flush() {
    this._issueData = null;
    return true;
  }
  parse(wrapper) {
    let issueId = wrapper.readInteger();
    let state = wrapper.readInteger();
    let categoryId = wrapper.readInteger();
    let reportedCategoryId = wrapper.readInteger();
    let issueAgeInMilliseconds = wrapper.readInteger();
    let priority = wrapper.readInteger();
    let groupingId = wrapper.readInteger();
    let reporterUserId = wrapper.readInteger();
    let reporterUserName = wrapper.readString();
    let reportedUserId = wrapper.readInteger();
    let reportedUserName = wrapper.readString();
    let pickerUserId = wrapper.readInteger();
    let pickerUserName = wrapper.readString();
    let message = wrapper.readString();
    let chatRecordId = wrapper.readInteger();
    let count = wrapper.readInteger();
    let patterns = [];
    for (let i = 0; i < count; i++) patterns.push(new PatternMatchData(wrapper));
    this._issueData = new IssueMessageData(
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
    );
    return true;
  }
};
