var RentableBotInfoData = class {
  static {
    __name(this, "RentableBotInfoData");
  }
  _id = -1;
  _roomIndex = 0;
  _isIgnored = false;
  _amIOwner = false;
  _amIAnyRoomController = false;
  _carryItemType = 0;
  _botSkills = [];
  _botSkillsWithCommands = [];
  _name = "";
  set id(e) {
    this._id = e;
  }
  set roomIndex(e) {
    this._roomIndex = e;
  }
  get id() {
    return this._id;
  }
  get roomIndex() {
    return this._roomIndex;
  }
  get isIgnored() {
    return this._isIgnored;
  }
  get amIOwner() {
    return this._amIOwner;
  }
  get amIAnyRoomController() {
    return this._amIAnyRoomController;
  }
  get carryItemType() {
    return this._carryItemType;
  }
  set isIgnored(e) {
    this._isIgnored = e;
  }
  set amIOwner(e) {
    this._amIOwner = e;
  }
  set amIAnyRoomController(e) {
    this._amIAnyRoomController = e;
  }
  set carryItemType(e) {
    this._carryItemType = e;
  }
  get botSkills() {
    return this._botSkills;
  }
  set botSkills(e) {
    this._botSkills = e;
  }
  get botSkillsWithCommands() {
    return this._botSkillsWithCommands;
  }
  set botSkillsWithCommands(e) {
    this._botSkillsWithCommands = e;
  }
  get name() {
    return this._name;
  }
  populate(e) {
    if (e.webID !== this.id) {
      this._botSkillsWithCommands = [];
    }
    this.id = e.webID;
    this.roomIndex = e.userRoomId;
    this.amIOwner = e.amIOwner;
    this.amIAnyRoomController = e.amIAnyRoomController;
    this.carryItemType = e.carryItem;
    this.botSkills = e.botSkills;
    this._name = e.name;
  }
  cloneAndSetSkillsWithCommands(e) {
    this._botSkills = [];
    for (let t of e) this.botSkills.push(t.id);
    this._botSkillsWithCommands = e.concat();
  }
};
