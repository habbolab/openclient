var InfoStandRentableBotData = class {
  static {
    __name(this, "InfoStandRentableBotData");
  }
  _userId = 0;
  _name = "";
  _badges = [];
  _carryItem = 0;
  _userRoomId = 0;
  _amIOwner = false;
  _amIAnyRoomController = false;
  _botSkills = [];
  set userId(e) {
    this._userId = e;
  }
  set name(e) {
    this._name = e;
  }
  set badges(e) {
    this._badges = e;
  }
  set carryItem(e) {
    this._carryItem = e;
  }
  set userRoomId(e) {
    this._userRoomId = e;
  }
  set amIOwner(e) {
    this._amIOwner = e;
  }
  set amIAnyRoomController(e) {
    this._amIAnyRoomController = e;
  }
  set botSkills(e) {
    this._botSkills = e;
  }
  get userId() {
    return this._userId;
  }
  get name() {
    return this._name;
  }
  get badges() {
    return this._badges.slice();
  }
  get carryItem() {
    return this._carryItem;
  }
  get userRoomId() {
    return this._userRoomId;
  }
  get amIOwner() {
    return this._amIOwner;
  }
  get amIAnyRoomController() {
    return this._amIAnyRoomController;
  }
  get botSkills() {
    return this._botSkills;
  }
  setData(e) {
    this.userId = e.webID;
    this.name = e.name;
    this.badges = e.badges;
    this.carryItem = e.carryItem;
    this.userRoomId = e.userRoomId;
    this.amIOwner = e.amIOwner;
    this.amIAnyRoomController = e.amIAnyRoomController;
    this.botSkills = e.botSkills;
  }
};
