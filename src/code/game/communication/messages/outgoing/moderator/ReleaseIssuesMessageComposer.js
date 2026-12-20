var ReleaseIssuesMessageComposer = class {
  static {
    __name(this, "ReleaseIssuesMessageComposer");
  }
  _data = [];
  constructor(issueIds) {
    this._data.push(issueIds.length);
    for (let issueId of issueIds) this._data.push(issueId);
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
