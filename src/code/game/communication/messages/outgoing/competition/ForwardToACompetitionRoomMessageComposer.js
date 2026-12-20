var ForwardToACompetitionRoomMessageComposer = class {
  static {
    __name(this, "ForwardToACompetitionRoomMessageComposer");
  }
  _array = [];
  constructor(goalCode, userId) {
    this._array.push(goalCode);
    this._array.push(userId);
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
