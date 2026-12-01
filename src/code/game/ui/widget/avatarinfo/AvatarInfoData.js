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
  set isIgnored(e) {
    this._isIgnored = e;
  }
  set canTrade(e) {
    this._canTrade = e;
  }
  set canTradeReason(e) {
    this._canTradeReason = e;
  }
  set canBeKicked(e) {
    this._canBeKicked = e;
  }
  set canBeBanned(e) {
    this._canBeBanned = e;
  }
  set canBeMuted(e) {
    this._canBeMuted = e;
  }
  set canBeAskedAsFriend(e) {
    this._canBeAskedAsFriend = e;
  }
  set amIOwner(e) {
    this._amIOwner = e;
  }
  set amIAnyRoomController(e) {
    this._amIAnyRoomController = e;
  }
  set respectLeft(e) {
    this._respectLeft = e;
  }
  set respectReplenishesLeft(e) {
    this._respectReplenishesLeft = e;
  }
  set isOwnUser(e) {
    this._isOwnUser = e;
  }
  set allowNameChange(e) {
    this._allowNameChange = e;
  }
  set isGuildRoom(e) {
    this._isGuildRoom = e;
  }
  set carryItemType(e) {
    this._carryItemType = e;
  }
  set myRoomControllerLevel(e) {
    this._myRoomControllerLevel = e;
  }
  set targetRoomControllerLevel(e) {
    this._targetRoomControllerLevel = e;
  }
  populate(e) {
    this._amIAnyRoomController = e.amIAnyRoomController;
    this._myRoomControllerLevel = e.myRoomControllerLevel;
    this._amIOwner = e.amIOwner;
    this._canBeAskedAsFriend = e.canBeAskedAsFriend;
    this._canBeKicked = e.canBeKicked;
    this._canBeBanned = e.canBeBanned;
    this._canBeMuted = e.canBeMuted;
    this._canTrade = e.canTrade;
    this._canTradeReason = e.canTradeReason;
    this._isIgnored = e.isIgnored;
    this._respectLeft = e.respectLeft;
    this._respectReplenishesLeft = e.respectReplenishesLeft;
    this._isOwnUser = e.type === RoomWidgetUserInfoUpdateEvent.OWN_USER;
    this._allowNameChange = e.allowNameChange;
    this._isGuildRoom = e.isGuildRoom;
    this._targetRoomControllerLevel = e.targetRoomControllerLevel;
    this._carryItemType = e.carryItem;
    this._isFriend = e.isFriend;
    this._isAmbassador = e.amIAnAmbassador;
    this._isBlocked = e.isBlocked;
  }
};
