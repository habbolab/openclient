var ForwardToACompetitionRoomMessageComposer = class {
  static {
    __name(this, "ForwardToACompetitionRoomMessageComposer");
  }
  _array = [];
  constructor(e, t) {
    this._array.push(e);
    this._array.push(t);
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
