var AvatarInfoData = class {
  static {
    __name(this, "AvatarInfoData");
  }
  _isIgnored = false;
  _canTrade = false;
  _canTradeReason = 0;
  _canBeKicked = false;
  _canBeBanned = false;
  _canBeMuted = false;
  _canBeAskedAsFriend = false;
  _amIOwner = false;
  _amIAnyRoomController = false;
  _respectLeft = 0;
  _respectReplenishesLeft = 0;
  _isOwnUser = false;
  _allowNameChange = false;
  _isGuildRoom = false;
  _carryItemType = 0;
  _myRoomControllerLevel = RoomControllerLevelEnum.NOT_CONTROLLER;
  _targetRoomControllerLevel = RoomControllerLevelEnum.NOT_CONTROLLER;
  _isFriend = false;
  _isAmbassador = false;
  _isBlocked = false;
  get isIgnored() {
    return this._isIgnored;
  }
  get canTrade() {
    return this._canTrade;
  }
  get canTradeReason() {
    return this._canTradeReason;
  }
  get canBeKicked() {
    return this._canBeKicked;
  }
  get canBeBanned() {
    return this._canBeBanned;
  }
  get canBeMuted() {
    return this._canBeMuted;
  }
  get canBeAskedAsFriend() {
    return this._canBeAskedAsFriend;
  }
  get amIOwner() {
    return this._amIOwner;
  }
  get amIAnyRoomController() {
    return this._amIAnyRoomController;
  }
  get respectLeft() {
    return this._respectLeft;
  }
  get respectReplenishesLeft() {
    return this._respectReplenishesLeft;
  }
  get isOwnUser() {
    return this._isOwnUser;
  }
  get allowNameChange() {
    return this._allowNameChange;
  }
  get isGuildRoom() {
    return this._isGuildRoom;
  }
  get carryItemType() {
    return this._carryItemType;
  }
  get myRoomControllerLevel() {
    return this._myRoomControllerLevel;
  }
  get targetRoomControllerLevel() {
    return this._targetRoomControllerLevel;
  }
  get isFriend() {
    return this._isFriend;
  }
  get isAmbassador() {
    return this._isAmbassador;
  }
  get isBlocked() {
    return this._isBlocked;
  }
  set isIgnored(isIgnored) {
    this._isIgnored = isIgnored;
  }
  set canTrade(canTrade) {
    this._canTrade = canTrade;
  }
  set canTradeReason(canTradeReason) {
    this._canTradeReason = canTradeReason;
  }
  set canBeKicked(canBeKicked) {
    this._canBeKicked = canBeKicked;
  }
  set canBeBanned(canBeBanned) {
    this._canBeBanned = canBeBanned;
  }
  set canBeMuted(canBeMuted) {
    this._canBeMuted = canBeMuted;
  }
  set canBeAskedAsFriend(canBeAskedAsFriend) {
    this._canBeAskedAsFriend = canBeAskedAsFriend;
  }
  set amIOwner(amIOwner) {
    this._amIOwner = amIOwner;
  }
  set amIAnyRoomController(amIAnyRoomController) {
    this._amIAnyRoomController = amIAnyRoomController;
  }
  set respectLeft(respectLeft) {
    this._respectLeft = respectLeft;
  }
  set respectReplenishesLeft(respectReplenishesLeft) {
    this._respectReplenishesLeft = respectReplenishesLeft;
  }
  set isOwnUser(isOwnUser) {
    this._isOwnUser = isOwnUser;
  }
  set allowNameChange(allowNameChange) {
    this._allowNameChange = allowNameChange;
  }
  set isGuildRoom(isGuildRoom) {
    this._isGuildRoom = isGuildRoom;
  }
  set carryItemType(carryItemType) {
    this._carryItemType = carryItemType;
  }
  set myRoomControllerLevel(myRoomControllerLevel) {
    this._myRoomControllerLevel = myRoomControllerLevel;
  }
  set targetRoomControllerLevel(targetRoomControllerLevel) {
    this._targetRoomControllerLevel = targetRoomControllerLevel;
  }
  populate(roomWidgetUserInfoUpdateEvent) {
    this._amIAnyRoomController = roomWidgetUserInfoUpdateEvent.amIAnyRoomController;
    this._myRoomControllerLevel = roomWidgetUserInfoUpdateEvent.myRoomControllerLevel;
    this._amIOwner = roomWidgetUserInfoUpdateEvent.amIOwner;
    this._canBeAskedAsFriend = roomWidgetUserInfoUpdateEvent.canBeAskedAsFriend;
    this._canBeKicked = roomWidgetUserInfoUpdateEvent.canBeKicked;
    this._canBeBanned = roomWidgetUserInfoUpdateEvent.canBeBanned;
    this._canBeMuted = roomWidgetUserInfoUpdateEvent.canBeMuted;
    this._canTrade = roomWidgetUserInfoUpdateEvent.canTrade;
    this._canTradeReason = roomWidgetUserInfoUpdateEvent.canTradeReason;
    this._isIgnored = roomWidgetUserInfoUpdateEvent.isIgnored;
    this._respectLeft = roomWidgetUserInfoUpdateEvent.respectLeft;
    this._respectReplenishesLeft = roomWidgetUserInfoUpdateEvent.respectReplenishesLeft;
    this._isOwnUser = roomWidgetUserInfoUpdateEvent.type === RoomWidgetUserInfoUpdateEvent.OWN_USER;
    this._allowNameChange = roomWidgetUserInfoUpdateEvent.allowNameChange;
    this._isGuildRoom = roomWidgetUserInfoUpdateEvent.isGuildRoom;
    this._targetRoomControllerLevel = roomWidgetUserInfoUpdateEvent.targetRoomControllerLevel;
    this._carryItemType = roomWidgetUserInfoUpdateEvent.carryItem;
    this._isFriend = roomWidgetUserInfoUpdateEvent.isFriend;
    this._isAmbassador = roomWidgetUserInfoUpdateEvent.amIAnAmbassador;
    this._isBlocked = roomWidgetUserInfoUpdateEvent.isBlocked;
  }
};
