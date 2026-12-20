var CompetitionRoomsData = class {
  static {
    __name(this, "CompetitionRoomsData");
  }
  _goalId = 0;
  _pageIndex = 0;
  _pageCount = 0;
  constructor(wrapper, goalId = 0, pageIndex = 0) {
    this._goalId = goalId;
    this._pageIndex = pageIndex;
    if (wrapper) {
      this._goalId = wrapper.readInteger();
      this._pageIndex = wrapper.readInteger();
      this._pageCount = wrapper.readInteger();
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
