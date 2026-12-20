var NavigatorData = class {
  constructor(navigator) {
    this._navigator = navigator;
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
  onRoomEnter(roomEntryInfoMessageParser) {
    this._enteredGuestRoom = null;
    this._currentRoomOwner = false;
    this._currentRoomOwner = roomEntryInfoMessageParser.owner;
    this._currentRoomId = roomEntryInfoMessageParser.guestRoomId;
  }
  onRoomExit() {
    this._roomEventData?.dispose();
    this._roomEventData = null;
    this._enteredGuestRoom?.dispose();
    this._enteredGuestRoom = null;
    this._currentRoomOwner = false;
  }
  set enteredRoom(enteredGuestRoom) {
    this._enteredGuestRoom?.dispose();
    this._enteredGuestRoom = enteredGuestRoom;
  }
  set roomEventData(roomEventData) {
    this._roomEventData?.dispose();
    this._roomEventData = roomEventData;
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
  set guestRoomSearchResults(guestRoomSearchResultData) {
    this.disposeCurrentMsg(guestRoomSearchResultData);
    this._adRoom = guestRoomSearchResultData.ad;
    this._loading = false;
  }
  set popularTags(popularRoomTagsData) {
    this.disposeCurrentMsg(popularRoomTagsData);
    this._loading = false;
  }
  set officialRooms(officialRoomsData) {
    this.disposeCurrentMsg(officialRoomsData);
    this._loading = false;
  }
  set categoriesWithVisitorData(categoriesWithVisitorCountData) {
    this.disposeCurrentMsg(categoriesWithVisitorCountData);
    this._loading = false;
  }
  disposeCurrentMsg(lastMsg) {
    if (this._lastMsg !== lastMsg) {
      this._lastMsg?.dispose();
      this._lastMsg = lastMsg;
    }
  }
  set adRoom(adRoom) {
    this._adRoom = adRoom;
  }
  set promotedRooms(promotedRooms) {
    this._promotedRooms = promotedRooms;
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
  set avatarId(avatarId) {
    this._avatarId = avatarId;
  }
  set createdFlatId(createdFlatId) {
    this._createdFlatId = createdFlatId;
  }
  set hcMember(hcMember) {
    this._hcMember = hcMember;
  }
  set eventMod(eventMod) {
    this._eventMod = eventMod;
  }
  set roomPicker(roomPicker) {
    this._roomPicker = roomPicker;
  }
  set hotRoomPopupOpen(hotRoomPopupOpen) {
    this._hotRoomPopupOpen = hotRoomPopupOpen;
  }
  set homeRoomId(homeRoomId) {
    this._homeRoomId = homeRoomId;
  }
  set currentRoomRating(currentRoomRating) {
    this._currentRoomRating = currentRoomRating;
  }
  set canRate(canRate) {
    this._canRate = canRate;
  }
  set settingsReceived(settingsReceived) {
    this._settingsReceived = settingsReceived;
  }
  set adIndex(adIndex) {
    this._adIndex = adIndex;
  }
  set currentRoomIsStaffPick(currentRoomIsStaffPick) {
    this._currentRoomIsStaffPick = currentRoomIsStaffPick;
  }
  set categories(allCategories) {
    this._allCategories = allCategories;
    this._visibleCategories = [];
    for (let category of this._allCategories)
      if (category.visible) {
        this._visibleCategories.push(category);
      }
  }
  get allCategories() {
    return this._allCategories;
  }
  get visibleCategories() {
    return this._visibleCategories;
  }
  getCategoryById(nodeId) {
    for (let category of this._allCategories) if (category.nodeId === nodeId) return category;
    return null;
  }
  set eventCategories(allEventCategories) {
    this._allEventCategories = allEventCategories;
    this._visibleEventCategories = [];
    for (let category of this._allEventCategories)
      if (category.visible) {
        this._visibleEventCategories.push(category);
      }
  }
  get allEventCategories() {
    return this._allEventCategories;
  }
  get visibleEventCategories() {
    return this._visibleEventCategories;
  }
  getEventCategoryById(categoryId) {
    for (let category of this._allEventCategories) if (category.categoryId === categoryId) return category;
    return null;
  }
  onFavourites(favouritesMessageParser) {
    this._favouriteLimit = favouritesMessageParser.limit;
    this._favouriteCount = favouritesMessageParser.favouriteRoomIds.length;
    this._favouritesByRoomId = new Map();
    for (let roomId of favouritesMessageParser.favouriteRoomIds) this._favouritesByRoomId.set(roomId, "yes");
  }
  favouriteChanged(roomId, isFavourite) {
    this._favouritesByRoomId.set(roomId, isFavourite ? "yes" : null);
    this._favouriteCount += isFavourite ? 1 : -1;
  }
  isCurrentRoomFavourite() {
    let flatId = this._enteredGuestRoom?.flatId ?? -1;
    return this._favouritesByRoomId.get(flatId) != null;
  }
  isCurrentRoomHome() {
    return this._enteredGuestRoom == null ? false : this._homeRoomId === this._enteredGuestRoom.flatId;
  }
  isRoomFavourite(roomId) {
    return this._favouritesByRoomId.get(roomId) != null;
  }
  isFavouritesFull() {
    return this._favouriteCount >= this._favouriteLimit;
  }
  isRoomHome(roomId) {
    return roomId === this._homeRoomId;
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
    let roomSessionTags = this._roomSessionTags;
    this._roomSessionTags = null;
    return roomSessionTags;
  }
  set roomSessionTags(roomSessionTags) {
    this._roomSessionTags = roomSessionTags;
  }
  get competitionRoomsData() {
    return this._competitionRoomsData;
  }
  set competitionRoomsData(competitionRoomsData) {
    this._competitionRoomsData = competitionRoomsData;
  }
};
