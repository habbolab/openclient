var CompetitionRoomsSearchMessageComposer = class {
  static {
    __name(this, "CompetitionRoomsSearchMessageComposer");
  }
  _data = [];
  constructor(goalId, pageIndex) {
    this._data.push(goalId);
    this._data.push(pageIndex);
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
