var CloseIssuesMessageComposer = class {
  static {
    __name(this, "CloseIssuesMessageComposer");
  }
  _data = [];
  constructor(issueIds, resolution) {
    this._data.push(resolution);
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
