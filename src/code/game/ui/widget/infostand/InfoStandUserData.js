var InfoStandUserData = class {
  static {
    __name(this, "InfoStandUserData");
  }
  _userId = 0;
  _userName = "";
  _badges = [];
  _selectedBadges = [];
  _badgesRank = -1;
  _groupId = 0;
  _groupName = "";
  _groupBadgeId = "";
  _respectLeft = 0;
  _respectReplenishesLeft = 0;
  _carryItem = 0;
  _userRoomId = 0;
  _type = "";
  _petRespectLeft = 0;
  set userId(e) {
    this._userId = e;
  }
  set userName(e) {
    this._userName = e;
  }
  set badges(e) {
    this._badges = e;
  }
  set selectedBadges(e) {
    this._selectedBadges = e ?? [];
  }
  set badgesRank(e) {
    this._badgesRank = e;
  }
  set groupId(e) {
    this._groupId = e;
  }
  set groupName(e) {
    this._groupName = e;
  }
  set groupBadgeId(e) {
    this._groupBadgeId = e;
  }
  set respectLeft(e) {
    this._respectLeft = e;
  }
  set respectReplenishesLeft(e) {
    this._respectReplenishesLeft = e;
  }
  set carryItem(e) {
    this._carryItem = e;
  }
  set userRoomId(e) {
    this._userRoomId = e;
  }
  set type(e) {
    this._type = e;
  }
  set petRespectLeft(e) {
    this._petRespectLeft = e;
  }
  get userId() {
    return this._userId;
  }
  get userName() {
    return this._userName;
  }
  get badges() {
    return this._badges.slice();
  }
  get selectedBadges() {
    return this._selectedBadges.slice();
  }
  get badgesRank() {
    return this._badgesRank;
  }
  get groupId() {
    return this._groupId;
  }
  get groupName() {
    return this._groupName;
  }
  get groupBadgeId() {
    return this._groupBadgeId;
  }
  get respectLeft() {
    return this._respectLeft;
  }
  get respectReplenishesLeft() {
    return this._respectReplenishesLeft;
  }
  get carryItem() {
    return this._carryItem;
  }
  get userRoomId() {
    return this._userRoomId;
  }
  get type() {
    return this._type;
  }
  get petRespectLeft() {
    return this._petRespectLeft;
  }
  getSelectedBadge(e) {
    for (let t of this._selectedBadges) if (t != null && t.slotIndex === e) return t;
    return null;
  }
  getBadgeSlot(e) {
    for (let t of this._selectedBadges) if (t != null && t.badgeCode === e) return t.slotIndex;
    return this._badges.indexOf(e);
  }
  isBot() {
    return this.type === RoomWidgetUserInfoUpdateEvent.BOT;
  }
  setData(e) {
    this.userId = e.webID;
    this.userName = e.name;
    this.badges = e.badges;
    this.selectedBadges = e.selectedBadges;
    this.badgesRank = e.badgesRank;
    this.groupId = e.groupId;
    this.groupName = e.groupName;
    this.groupBadgeId = e.groupBadgeId;
    this.respectLeft = e.respectLeft;
    this.respectReplenishesLeft = e.respectReplenishesLeft;
    this.carryItem = e.carryItem;
    this.userRoomId = e.userRoomId;
    this.type = e.type;
  }
};
