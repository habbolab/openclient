var PickIssuesMessageComposer = class {
  static {
    __name(this, "PickIssuesMessageComposer");
  }
  _data = [];
  constructor(issueIds, retryEnabled, retryCount, message) {
    this._data.push(issueIds.length);
    for (let issueId of issueIds) this._data.push(issueId);
    this._data.push(retryEnabled);
    this._data.push(retryCount);
    this._data.push(message);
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
