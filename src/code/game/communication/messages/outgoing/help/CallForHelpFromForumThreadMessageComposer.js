var CallForHelpFromForumThreadMessageComposer = class {
  static {
    __name(this, "CallForHelpFromForumThreadMessageComposer");
  }
  _data = [];
  constructor(e, t, r, a, s, o) {
    this._data = [e, t, r, a, s, o];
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
