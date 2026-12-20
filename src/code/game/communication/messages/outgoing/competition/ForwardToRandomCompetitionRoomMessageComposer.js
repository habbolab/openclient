var ForwardToRandomCompetitionRoomMessageComposer = class {
  static {
    __name(this, "ForwardToRandomCompetitionRoomMessageComposer");
  }
  _array = [];
  constructor(goalCode) {
    this._array.push(goalCode);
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
