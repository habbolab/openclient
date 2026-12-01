var TreasureHuntWinnerInfo = class {
  static {
    __name(this, "TreasureHuntWinnerInfo");
  }
  _huntId;
  _userId;
  _userName;
  _userFigure;
  _userGender;
  constructor(e) {
    this._huntId = e.readString();
    this._userId = e.readInteger();
    this._userName = e.readString();
    this._userFigure = e.readString();
    this._userGender = e.readString();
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
