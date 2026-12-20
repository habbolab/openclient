var UpdateGuildBadgeMessageComposer = class {
  static {
    __name(this, "UpdateGuildBadgeMessageComposer");
  }
  _data = [];
  constructor(groupId, badgeParts) {
    this._data.push(groupId);
    this._data.push(badgeParts.length);
    for (let i = 0; i < badgeParts.length; i++) this._data.push(badgeParts[i] | 0);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
