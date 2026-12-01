var ForwardToRandomCompetitionRoomMessageComposer = class {
  static {
    __name(this, "ForwardToRandomCompetitionRoomMessageComposer");
  }
  _array = [];
  constructor(e) {
    this._array.push(e);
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
