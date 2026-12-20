var CloseIssueDefaultActionMessageComposer = class {
  static {
    __name(this, "CloseIssueDefaultActionMessageComposer");
  }
  _data = [];
  constructor(issueId, issueIds, topicId) {
    this._data.push(issueId);
    this._data.push(issueIds.length);
    for (let otherIssueId of issueIds) this._data.push(otherIssueId);
    this._data.push(topicId);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
