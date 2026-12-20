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
  set userId(userId) {
    this._userId = userId;
  }
  set name(name) {
    this._name = name;
  }
  set badges(badges) {
    this._badges = badges;
  }
  set carryItem(carryItem) {
    this._carryItem = carryItem;
  }
  set userRoomId(userRoomId) {
    this._userRoomId = userRoomId;
  }
  set amIOwner(amIOwner) {
    this._amIOwner = amIOwner;
  }
  set amIAnyRoomController(amIAnyRoomController) {
    this._amIAnyRoomController = amIAnyRoomController;
  }
  set botSkills(botSkills) {
    this._botSkills = botSkills;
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
  setData(roomWidgetRentableBotInfoUpdateEvent) {
    this.userId = roomWidgetRentableBotInfoUpdateEvent.webID;
    this.name = roomWidgetRentableBotInfoUpdateEvent.name;
    this.badges = roomWidgetRentableBotInfoUpdateEvent.badges;
    this.carryItem = roomWidgetRentableBotInfoUpdateEvent.carryItem;
    this.userRoomId = roomWidgetRentableBotInfoUpdateEvent.userRoomId;
    this.amIOwner = roomWidgetRentableBotInfoUpdateEvent.amIOwner;
    this.amIAnyRoomController = roomWidgetRentableBotInfoUpdateEvent.amIAnyRoomController;
    this.botSkills = roomWidgetRentableBotInfoUpdateEvent.botSkills;
  }
};
