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
  set userId(userId) {
    this._userId = userId;
  }
  set userName(userName) {
    this._userName = userName;
  }
  set badges(badges) {
    this._badges = badges;
  }
  set selectedBadges(selectedBadges) {
    this._selectedBadges = selectedBadges ?? [];
  }
  set badgesRank(badgesRank) {
    this._badgesRank = badgesRank;
  }
  set groupId(groupId) {
    this._groupId = groupId;
  }
  set groupName(groupName) {
    this._groupName = groupName;
  }
  set groupBadgeId(groupBadgeId) {
    this._groupBadgeId = groupBadgeId;
  }
  set respectLeft(respectLeft) {
    this._respectLeft = respectLeft;
  }
  set respectReplenishesLeft(respectReplenishesLeft) {
    this._respectReplenishesLeft = respectReplenishesLeft;
  }
  set carryItem(carryItem) {
    this._carryItem = carryItem;
  }
  set userRoomId(userRoomId) {
    this._userRoomId = userRoomId;
  }
  set type(type) {
    this._type = type;
  }
  set petRespectLeft(petRespectLeft) {
    this._petRespectLeft = petRespectLeft;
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
  getSelectedBadge(slotIndex) {
    for (let selectedBadge of this._selectedBadges)
      if (selectedBadge != null && selectedBadge.slotIndex === slotIndex) return selectedBadge;
    return null;
  }
  getBadgeSlot(badgeCode) {
    for (let selectedBadge of this._selectedBadges)
      if (selectedBadge != null && selectedBadge.badgeCode === badgeCode) return selectedBadge.slotIndex;
    return this._badges.indexOf(badgeCode);
  }
  isBot() {
    return this.type === RoomWidgetUserInfoUpdateEvent.BOT;
  }
  setData(roomWidgetUserInfoUpdateEvent) {
    this.userId = roomWidgetUserInfoUpdateEvent.webID;
    this.userName = roomWidgetUserInfoUpdateEvent.name;
    this.badges = roomWidgetUserInfoUpdateEvent.badges;
    this.selectedBadges = roomWidgetUserInfoUpdateEvent.selectedBadges;
    this.badgesRank = roomWidgetUserInfoUpdateEvent.badgesRank;
    this.groupId = roomWidgetUserInfoUpdateEvent.groupId;
    this.groupName = roomWidgetUserInfoUpdateEvent.groupName;
    this.groupBadgeId = roomWidgetUserInfoUpdateEvent.groupBadgeId;
    this.respectLeft = roomWidgetUserInfoUpdateEvent.respectLeft;
    this.respectReplenishesLeft = roomWidgetUserInfoUpdateEvent.respectReplenishesLeft;
    this.carryItem = roomWidgetUserInfoUpdateEvent.carryItem;
    this.userRoomId = roomWidgetUserInfoUpdateEvent.userRoomId;
    this.type = roomWidgetUserInfoUpdateEvent.type;
  }
};
