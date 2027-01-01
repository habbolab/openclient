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
  static getDoorModeLocalizationKey(doorMode) {
    switch (doorMode) {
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
  set tradeMode(tradeMode) {
    this._tradeMode = tradeMode;
  }
  get allowPets() {
    return this._allowPets;
  }
  set allowPets(allowPets) {
    this._allowPets = allowPets;
  }
  get allowFoodConsume() {
    return this._allowFoodConsume;
  }
  set allowFoodConsume(allowFoodConsume) {
    this._allowFoodConsume = allowFoodConsume;
  }
  get allowWalkThrough() {
    return this._allowWalkThrough;
  }
  set allowWalkThrough(allowWalkThrough) {
    this._allowWalkThrough = allowWalkThrough;
  }
  get hideWalls() {
    return this._hideWalls;
  }
  set hideWalls(hideWalls) {
    this._hideWalls = hideWalls;
  }
  get wallThickness() {
    return this._wallThickness;
  }
  set wallThickness(wallThickness) {
    this._wallThickness = wallThickness;
  }
  get floorThickness() {
    return this._floorThickness;
  }
  set floorThickness(floorThickness) {
    this._floorThickness = floorThickness;
  }
  get leaveOnDoorTileEnabled() {
    return this._leaveOnDoorTileEnabled;
  }
  set leaveOnDoorTileEnabled(leaveOnDoorTileEnabled) {
    this._leaveOnDoorTileEnabled = leaveOnDoorTileEnabled;
  }
  get idleSleepEnabled() {
    return this._idleSleepEnabled;
  }
  set idleSleepEnabled(idleSleepEnabled) {
    this._idleSleepEnabled = idleSleepEnabled;
  }
  get idleSleepTimeoutSeconds() {
    return this._idleSleepTimeoutSeconds;
  }
  set idleSleepTimeoutSeconds(idleSleepTimeoutSeconds) {
    this._idleSleepTimeoutSeconds = idleSleepTimeoutSeconds;
  }
  get idleAutokickEnabled() {
    return this._idleAutokickEnabled;
  }
  set idleAutokickEnabled(idleAutokickEnabled) {
    this._idleAutokickEnabled = idleAutokickEnabled;
  }
  get idleAutokickTimeoutSeconds() {
    return this._idleAutokickTimeoutSeconds;
  }
  set idleAutokickTimeoutSeconds(idleAutokickTimeoutSeconds) {
    this._idleAutokickTimeoutSeconds = idleAutokickTimeoutSeconds;
  }
  get muteAllPets() {
    return this._muteAllPets;
  }
  set muteAllPets(muteAllPets) {
    this._muteAllPets = muteAllPets;
  }
  get roomId() {
    return this._roomId;
  }
  set roomId(roomId) {
    this._roomId = roomId;
  }
  get name() {
    return this._name;
  }
  set name(name) {
    this._name = name;
  }
  get description() {
    return this._description;
  }
  set description(description) {
    this._description = description;
  }
  get doorMode() {
    return this._doorMode;
  }
  set doorMode(doorMode) {
    this._doorMode = doorMode;
  }
  get categoryId() {
    return this._categoryId;
  }
  set categoryId(categoryId) {
    this._categoryId = categoryId;
  }
  get maximumVisitors() {
    return this._maximumVisitors;
  }
  set maximumVisitors(maximumVisitors) {
    this._maximumVisitors = maximumVisitors;
  }
  get maximumVisitorsLimit() {
    return this._maximumVisitorsLimit;
  }
  set maximumVisitorsLimit(maximumVisitorsLimit) {
    this._maximumVisitorsLimit = maximumVisitorsLimit;
  }
  get tags() {
    return this._tags;
  }
  set tags(tags) {
    this._tags = tags;
  }
  setFlatController(highlightedUserId, flatControllerData) {
    if (this._controllersById) {
      if (flatControllerData == null) {
        this._controllersById.delete(highlightedUserId);
      } else {
        this._controllersById.set(highlightedUserId, flatControllerData);
      }
      this._controllerList = null;
      this._highlightedUserId = highlightedUserId;
    }
  }
  get roomModerationSettings() {
    return this._roomModerationSettings;
  }
  set roomModerationSettings(roomModerationSettings) {
    this._roomModerationSettings = roomModerationSettings;
  }
  get controllersById() {
    return this._controllersById;
  }
  set controllersById(controllersById) {
    this._controllersById = controllersById;
    this._controllerList = null;
  }
  get controllerList() {
    if (!this._controllerList) {
      let controllers = this._controllersById ? Array.from(this._controllersById.values()) : [];
      controllers.sort((left, right) =>
        left.userName.toLocaleLowerCase().localeCompare(right.userName.toLocaleLowerCase()),
      );
      this._controllerList = controllers;
    }
    return this._controllerList;
  }
  get highlightedUserId() {
    return this._highlightedUserId;
  }
  setBannedUser(userId, bannedUserData) {
    this._bannedUsersById ??= new Map();
    if (bannedUserData == null) {
      this._bannedUsersById.delete(userId);
    } else {
      this._bannedUsersById.set(userId, bannedUserData);
    }
    this._bannedUsersList = null;
  }
  get bannedUsersById() {
    return this._bannedUsersById;
  }
  get bannedUsersList() {
    if (!this._bannedUsersList) {
      let bannedUsers = this._bannedUsersById ? Array.from(this._bannedUsersById.values()) : [];
      bannedUsers.sort((left, right) =>
        left.userName.toLocaleLowerCase().localeCompare(right.userName.toLocaleLowerCase()),
      );
      this._bannedUsersList = bannedUsers;
    }
    return this._bannedUsersList;
  }
  get chatSettings() {
    return this._chatSettings;
  }
  set chatSettings(chatSettings) {
    this._chatSettings = chatSettings;
  }
  get allowNavigatorDynamicCats() {
    return this._allowNavigatorDynamicCats;
  }
  set allowNavigatorDynamicCats(allowNavigatorDynamicCats) {
    this._allowNavigatorDynamicCats = allowNavigatorDynamicCats;
  }
  get hiddenByBc() {
    return this._hiddenByBc;
  }
  set hiddenByBc(hiddenByBc) {
    this._hiddenByBc = hiddenByBc;
  }
};
