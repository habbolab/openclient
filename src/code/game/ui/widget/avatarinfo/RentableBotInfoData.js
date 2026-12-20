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
  set id(id) {
    this._id = id;
  }
  set roomIndex(roomIndex) {
    this._roomIndex = roomIndex;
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
  set isIgnored(isIgnored) {
    this._isIgnored = isIgnored;
  }
  set amIOwner(amIOwner) {
    this._amIOwner = amIOwner;
  }
  set amIAnyRoomController(amIAnyRoomController) {
    this._amIAnyRoomController = amIAnyRoomController;
  }
  set carryItemType(carryItemType) {
    this._carryItemType = carryItemType;
  }
  get botSkills() {
    return this._botSkills;
  }
  set botSkills(botSkills) {
    this._botSkills = botSkills;
  }
  get botSkillsWithCommands() {
    return this._botSkillsWithCommands;
  }
  set botSkillsWithCommands(botSkillsWithCommands) {
    this._botSkillsWithCommands = botSkillsWithCommands;
  }
  get name() {
    return this._name;
  }
  populate(roomWidgetRentableBotInfoUpdateEvent) {
    if (roomWidgetRentableBotInfoUpdateEvent.webID !== this.id) {
      this._botSkillsWithCommands = [];
    }
    this.id = roomWidgetRentableBotInfoUpdateEvent.webID;
    this.roomIndex = roomWidgetRentableBotInfoUpdateEvent.userRoomId;
    this.amIOwner = roomWidgetRentableBotInfoUpdateEvent.amIOwner;
    this.amIAnyRoomController = roomWidgetRentableBotInfoUpdateEvent.amIAnyRoomController;
    this.carryItemType = roomWidgetRentableBotInfoUpdateEvent.carryItem;
    this.botSkills = roomWidgetRentableBotInfoUpdateEvent.botSkills;
    this._name = roomWidgetRentableBotInfoUpdateEvent.name;
  }
  cloneAndSetSkillsWithCommands(skillsWithCommands) {
    this._botSkills = [];
    for (let skill of skillsWithCommands) this.botSkills.push(skill.id);
    this._botSkillsWithCommands = skillsWithCommands.concat();
  }
};
