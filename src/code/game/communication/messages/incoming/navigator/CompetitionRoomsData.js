var CompetitionRoomsData = class {
  static {
    __name(this, "CompetitionRoomsData");
  }
  _goalId = 0;
  _pageIndex = 0;
  _pageCount = 0;
  constructor(e, t = 0, r = 0) {
    this._goalId = t;
    this._pageIndex = r;
    if (e) {
      this._goalId = e.readInteger();
      this._pageIndex = e.readInteger();
      this._pageCount = e.readInteger();
    }
  }
  get goalId() {
    return this._goalId;
  }
  get pageIndex() {
    return this._pageIndex;
  }
  get pageCount() {
    return this._pageCount;
  }
};
