var TreasureHuntWinnerInfo = class {
  static {
    __name(this, "TreasureHuntWinnerInfo");
  }
  _huntId;
  _userId;
  _userName;
  _userFigure;
  _userGender;
  constructor(wrapper) {
    this._huntId = wrapper.readString();
    this._userId = wrapper.readInteger();
    this._userName = wrapper.readString();
    this._userFigure = wrapper.readString();
    this._userGender = wrapper.readString();
  }
  get huntId() {
    return this._huntId;
  }
  get userId() {
    return this._userId;
  }
  get userName() {
    return this._userName;
  }
  get userFigure() {
    return this._userFigure;
  }
  get userGender() {
    return this._userGender;
  }
};
