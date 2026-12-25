var UpdateForumReadMarkerMessageComposer = class {
  static {
    __name(this, "UpdateForumReadMarkerMessageComposer");
  }
  _array = [0];
  add(groupId, lastReadMessageId, isRead) {
    this._array.push(groupId, lastReadMessageId, isRead);
    this._array[0] = this._array[0] + 1;
  }
  getMessageArray() {
    return this._array ?? [];
  }
  get size() {
    return this._array?.[0] ?? 0;
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
