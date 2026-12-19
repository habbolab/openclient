var NavigatorData = class {
  constructor(e) {
    this._navigator = e;
  }
  static {
    __name(this, "NavigatorData");
  }
  _lastMsg = null;
  _roomEventData = null;
  _eventMod = false;
  _roomPicker = false;
  _currentRoomOwner = false;
  _currentRoomId = 0;
  _avatarId = 0;
  _enteredGuestRoom = null;
  _hcMember = false;
  _createdFlatId = 0;
  _hotRoomPopupOpen = false;
  _homeRoomId = 0;
  _settingsReceived = false;
  _allCategories = [];
  _visibleCategories = [];
  _allEventCategories = [];
  _visibleEventCategories = [];
  _favouriteLimit = 0;
  _favouriteCount = 0;
  _favouritesByRoomId = new Map();
  _loading = false;
  _currentRoomRating = 0;
  _canRate = false;
  _currentRoomIsStaffPick = false;
  _adIndex = 0;
  _adRoom = null;
  _promotedRooms = null;
  _friendList = new FriendList();
  _roomSessionTags = null;
  _competitionRoomsData = null;
  get canAddFavourite() {
    return this._enteredGuestRoom != null && !this._currentRoomOwner;
  }
  get canEditRoomSettings() {
    return (
      this._enteredGuestRoom != null &&
      (this._currentRoomOwner || this._navigator.sessionData.hasSecurity(SecurityLevelEnum.MODERATOR))
    );
  }
  onRoomEnter(e) {
    this._enteredGuestRoom = null;
    this._currentRoomOwner = false;
    this._currentRoomOwner = e.owner;
    this._currentRoomId = e.guestRoomId;
  }
  onRoomExit() {
    this._roomEventData?.dispose();
    this._roomEventData = null;
    this._enteredGuestRoom?.dispose();
    this._enteredGuestRoom = null;
    this._currentRoomOwner = false;
  }
  set enteredRoom(e) {
    this._enteredGuestRoom?.dispose();
    this._enteredGuestRoom = e;
  }
  set roomEventData(e) {
    this._roomEventData?.dispose();
    this._roomEventData = e;
  }
  get popularTagsArrived() {
    return this.popularTags != null;
  }
  get guestRoomSearchArrived() {
    return this.guestRoomSearchResults != null;
  }
  get officialRoomsArrived() {
    return this.officialRooms != null;
  }
  get categoriesWithVisitorCountArrived() {
    return this.categoriesWithVisitorData != null;
  }
  set guestRoomSearchResults(e) {
    this.disposeCurrentMsg(e);
    this._adRoom = e.ad;
    this._loading = false;
  }
  set popularTags(e) {
    this.disposeCurrentMsg(e);
    this._loading = false;
  }
  set officialRooms(e) {
    this.disposeCurrentMsg(e);
    this._loading = false;
  }
  set categoriesWithVisitorData(e) {
    this.disposeCurrentMsg(e);
    this._loading = false;
  }
  disposeCurrentMsg(e) {
    if (this._lastMsg !== e) {
      this._lastMsg?.dispose();
      this._lastMsg = e;
    }
  }
  set adRoom(e) {
    this._adRoom = e;
  }
  set promotedRooms(e) {
    this._promotedRooms = e;
  }
  get adRoom() {
    return this._adRoom;
  }
  get guestRoomSearchResults() {
    return this._lastMsg instanceof GuestRoomSearchResultData ? this._lastMsg : null;
  }
  get popularTags() {
    return this._lastMsg instanceof PopularRoomTagsData ? this._lastMsg : null;
  }
  get officialRooms() {
    return this._lastMsg instanceof OfficialRoomsData ? this._lastMsg : null;
  }
  get categoriesWithVisitorData() {
    return this._lastMsg instanceof CategoriesWithVisitorCountData ? this._lastMsg : null;
  }
  get promotedRooms() {
    return this._promotedRooms;
  }
  get roomEventData() {
    return this._roomEventData;
  }
  get avatarId() {
    return this._avatarId;
  }
  get eventMod() {
    return this._eventMod;
  }
  get roomPicker() {
    return this._roomPicker;
  }
  get currentRoomOwner() {
    return this._currentRoomOwner;
  }
  get enteredGuestRoom() {
    return this._enteredGuestRoom;
  }
  get hcMember() {
    return this._hcMember;
  }
  get createdFlatId() {
    return this._createdFlatId;
  }
  get homeRoomId() {
    return this._homeRoomId;
  }
  get hotRoomPopupOpen() {
    return this._hotRoomPopupOpen;
  }
  get currentRoomRating() {
    return this._currentRoomRating;
  }
  get canRate() {
    return this._canRate;
  }
  get settingsReceived() {
    return this._settingsReceived;
  }
  get adIndex() {
    return this._adIndex;
  }
  get currentRoomIsStaffPick() {
    return this._currentRoomIsStaffPick;
  }
  get currentRoomId() {
    return this._currentRoomId;
  }
  set avatarId(e) {
    this._avatarId = e;
  }
  set createdFlatId(e) {
    this._createdFlatId = e;
  }
  set hcMember(e) {
    this._hcMember = e;
  }
  set eventMod(e) {
    this._eventMod = e;
  }
  set roomPicker(e) {
    this._roomPicker = e;
  }
  set hotRoomPopupOpen(e) {
    this._hotRoomPopupOpen = e;
  }
  set homeRoomId(e) {
    this._homeRoomId = e;
  }
  set currentRoomRating(e) {
    this._currentRoomRating = e;
  }
  set canRate(e) {
    this._canRate = e;
  }
  set settingsReceived(e) {
    this._settingsReceived = e;
  }
  set adIndex(e) {
    this._adIndex = e;
  }
  set currentRoomIsStaffPick(e) {
    this._currentRoomIsStaffPick = e;
  }
  set categories(e) {
    this._allCategories = e;
    this._visibleCategories = [];
    for (let t of this._allCategories)
      if (t.visible) {
        this._visibleCategories.push(t);
      }
  }
  get allCategories() {
    return this._allCategories;
  }
  get visibleCategories() {
    return this._visibleCategories;
  }
  getCategoryById(e) {
    for (let t of this._allCategories) if (t.nodeId === e) return t;
    return null;
  }
  set eventCategories(e) {
    this._allEventCategories = e;
    this._visibleEventCategories = [];
    for (let t of this._allEventCategories)
      if (t.visible) {
        this._visibleEventCategories.push(t);
      }
  }
  get allEventCategories() {
    return this._allEventCategories;
  }
  get visibleEventCategories() {
    return this._visibleEventCategories;
  }
  getEventCategoryById(e) {
    for (let t of this._allEventCategories) if (t.categoryId === e) return t;
    return null;
  }
  onFavourites(e) {
    this._favouriteLimit = e.limit;
    this._favouriteCount = e.favouriteRoomIds.length;
    this._favouritesByRoomId = new Map();
    for (let t of e.favouriteRoomIds) this._favouritesByRoomId.set(t, "yes");
  }
  favouriteChanged(e, t) {
    this._favouritesByRoomId.set(e, t ? "yes" : null);
    this._favouriteCount += t ? 1 : -1;
  }
  isCurrentRoomFavourite() {
    let e = this._enteredGuestRoom?.flatId ?? -1;
    return this._favouritesByRoomId.get(e) != null;
  }
  isCurrentRoomHome() {
    return this._enteredGuestRoom == null ? false : this._homeRoomId === this._enteredGuestRoom.flatId;
  }
  isRoomFavourite(e) {
    return this._favouritesByRoomId.get(e) != null;
  }
  isFavouritesFull() {
    return this._favouriteCount >= this._favouriteLimit;
  }
  isRoomHome(e) {
    return e === this._homeRoomId;
  }
  startLoading() {
    this._loading = true;
  }
  isLoading() {
    return this._loading;
  }
  get friendList() {
    return this._friendList;
  }
  getAndResetSessionTags() {
    let e = this._roomSessionTags;
    this._roomSessionTags = null;
    return e;
  }
  set roomSessionTags(e) {
    this._roomSessionTags = e;
  }
  get competitionRoomsData() {
    return this._competitionRoomsData;
  }
  set competitionRoomsData(e) {
    this._competitionRoomsData = e;
  }
};
