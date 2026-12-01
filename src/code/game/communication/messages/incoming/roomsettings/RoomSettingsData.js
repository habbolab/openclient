var RoomSettingsData = class RoomSettingsData {
  static {
    __name(this, "RoomSettingsData");
  }
  static DOORMODE_CLOSED = 1;
  static DOORMODE_INVISIBLE = 3;
  static DOORMODE_FROZEN = 6;
  static DOORMODE_FRIENDS_ONLY = 7;
  static DOORMODE_NOOBS_ONLY = 4;
  static DOORMODE_OPEN = 0;
  static DOORMODE_PASSWORD = 2;
  static TRADEMODE_ALLOWED = 2;
  static TRADEMODE_NOT_ALLOWED = 0;
  static TRADEMODE_WITH_CONTROLLER = 1;
  _roomId = 0;
  _name = "";
  _description = "";
  _doorMode = 0;
  _categoryId = 0;
  _maximumVisitors = 0;
  _maximumVisitorsLimit = 0;
  _tags = [];
  _tradeMode = 0;
  _allowPets = false;
  _allowFoodConsume = false;
  _allowWalkThrough = false;
  _hideWalls = false;
  _wallThickness = 0;
  _floorThickness = 0;
  _leaveOnDoorTileEnabled = true;
  _idleSleepEnabled = true;
  _idleSleepTimeoutSeconds = 0;
  _idleAutokickEnabled = true;
  _idleAutokickTimeoutSeconds = 0;
  _muteAllPets = false;
  _controllersById = null;
  _controllerList = null;
  _highlightedUserId = 0;
  _bannedUsersById = null;
  _bannedUsersList = null;
  _roomModerationSettings = null;
  _chatSettings = null;
  _allowNavigatorDynamicCats = false;
  _hiddenByBc = false;
  static getDoorModeLocalizationKey(e) {
    switch (e) {
      case RoomSettingsData.DOORMODE_OPEN:
        return "${navigator.door.mode.open}";
      case RoomSettingsData.DOORMODE_CLOSED:
        return "${navigator.door.mode.closed}";
      case RoomSettingsData.DOORMODE_PASSWORD:
        return "${navigator.door.mode.password}";
      case RoomSettingsData.DOORMODE_INVISIBLE:
        return "${navigator.door.mode.invisible}";
      case RoomSettingsData.DOORMODE_FRIENDS_ONLY:
        return "${roomsettings.access_rights.friends}";
      case RoomSettingsData.DOORMODE_NOOBS_ONLY:
        return "${navigator.door.mode.noobs_only}";
      default:
        return "";
    }
  }
  get tradeMode() {
    return this._tradeMode;
  }
  set tradeMode(e) {
    this._tradeMode = e;
  }
  get allowPets() {
    return this._allowPets;
  }
  set allowPets(e) {
    this._allowPets = e;
  }
  get allowFoodConsume() {
    return this._allowFoodConsume;
  }
  set allowFoodConsume(e) {
    this._allowFoodConsume = e;
  }
  get allowWalkThrough() {
    return this._allowWalkThrough;
  }
  set allowWalkThrough(e) {
    this._allowWalkThrough = e;
  }
  get hideWalls() {
    return this._hideWalls;
  }
  set hideWalls(e) {
    this._hideWalls = e;
  }
  get wallThickness() {
    return this._wallThickness;
  }
  set wallThickness(e) {
    this._wallThickness = e;
  }
  get floorThickness() {
    return this._floorThickness;
  }
  set floorThickness(e) {
    this._floorThickness = e;
  }
  get leaveOnDoorTileEnabled() {
    return this._leaveOnDoorTileEnabled;
  }
  set leaveOnDoorTileEnabled(e) {
    this._leaveOnDoorTileEnabled = e;
  }
  get idleSleepEnabled() {
    return this._idleSleepEnabled;
  }
  set idleSleepEnabled(e) {
    this._idleSleepEnabled = e;
  }
  get idleSleepTimeoutSeconds() {
    return this._idleSleepTimeoutSeconds;
  }
  set idleSleepTimeoutSeconds(e) {
    this._idleSleepTimeoutSeconds = e;
  }
  get idleAutokickEnabled() {
    return this._idleAutokickEnabled;
  }
  set idleAutokickEnabled(e) {
    this._idleAutokickEnabled = e;
  }
  get idleAutokickTimeoutSeconds() {
    return this._idleAutokickTimeoutSeconds;
  }
  set idleAutokickTimeoutSeconds(e) {
    this._idleAutokickTimeoutSeconds = e;
  }
  get muteAllPets() {
    return this._muteAllPets;
  }
  set muteAllPets(e) {
    this._muteAllPets = e;
  }
  get roomId() {
    return this._roomId;
  }
  set roomId(e) {
    this._roomId = e;
  }
  get name() {
    return this._name;
  }
  set name(e) {
    this._name = e;
  }
  get description() {
    return this._description;
  }
  set description(e) {
    this._description = e;
  }
  get doorMode() {
    return this._doorMode;
  }
  set doorMode(e) {
    this._doorMode = e;
  }
  get categoryId() {
    return this._categoryId;
  }
  set categoryId(e) {
    this._categoryId = e;
  }
  get maximumVisitors() {
    return this._maximumVisitors;
  }
  set maximumVisitors(e) {
    this._maximumVisitors = e;
  }
  get maximumVisitorsLimit() {
    return this._maximumVisitorsLimit;
  }
  set maximumVisitorsLimit(e) {
    this._maximumVisitorsLimit = e;
  }
  get tags() {
    return this._tags;
  }
  set tags(e) {
    this._tags = e;
  }
  setFlatController(e, t) {
    if (this._controllersById) {
      this._controllersById.set(e, t);
      this._controllerList = null;
      this._highlightedUserId = e;
    }
  }
  get roomModerationSettings() {
    return this._roomModerationSettings;
  }
  set roomModerationSettings(e) {
    this._roomModerationSettings = e;
  }
  get controllersById() {
    return this._controllersById;
  }
  set controllersById(e) {
    this._controllersById = e;
  }
  get controllerList() {
    if (!this._controllerList) {
      let e = this._controllersById ? Array.from(this._controllersById.values()) : [];
      e.sort((t, r) => t.userName.toLocaleLowerCase().localeCompare(r.userName.toLocaleLowerCase()));
      this._controllerList = e;
    }
    return this._controllerList;
  }
  get highlightedUserId() {
    return this._highlightedUserId;
  }
  setBannedUser(e, t) {
    if (this._bannedUsersById) {
      this._bannedUsersList = null;
    } else {
      this._bannedUsersById = new Map();
    }
    this._bannedUsersById.set(e, t);
  }
  get bannedUsersById() {
    return this._bannedUsersById;
  }
  get bannedUsersList() {
    if (!this._bannedUsersList) {
      let e = this._bannedUsersById ? Array.from(this._bannedUsersById.values()) : [];
      e.sort((t, r) => t.userName.toLocaleLowerCase().localeCompare(r.userName.toLocaleLowerCase()));
      this._bannedUsersList = e;
    }
    return this._bannedUsersList;
  }
  get chatSettings() {
    return this._chatSettings;
  }
  set chatSettings(e) {
    this._chatSettings = e;
  }
  get allowNavigatorDynamicCats() {
    return this._allowNavigatorDynamicCats;
  }
  set allowNavigatorDynamicCats(e) {
    this._allowNavigatorDynamicCats = e;
  }
  get hiddenByBc() {
    return this._hiddenByBc;
  }
  set hiddenByBc(e) {
    this._hiddenByBc = e;
  }
};
