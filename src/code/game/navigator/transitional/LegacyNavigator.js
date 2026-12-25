var LegacyNavigator = class {
  static {
    __name(this, "LegacyNavigator");
  }
  _habboNewNavigator;
  _oldNavigator;
  _fakeMainViewCtrl;
  _roomSettingsCtrl;
  _roomInfoViewCtrl;
  _roomCreateViewCtrl;
  _passwordInput;
  _doorbell;
  _officialRoomEntryManager;
  _roomEventViewCtrl;
  _roomEventInfoCtrl;
  _roomFilterCtrl;
  _enforceCategoryCtrl;
  constructor(habboNewNavigator, oldNavigator) {
    this._habboNewNavigator = habboNewNavigator;
    this._oldNavigator = oldNavigator;
    this._fakeMainViewCtrl = new FakeMainViewCtrl(habboNewNavigator, oldNavigator);
    this._roomSettingsCtrl = new RoomSettingsCtrl(this);
    this._roomInfoViewCtrl = new RoomInfoViewCtrl(this);
    this._roomCreateViewCtrl = new RoomCreateViewCtrl(this);
    this._passwordInput = new GuestRoomPasswordInput(this);
    this._doorbell = new GuestRoomDoorbell(this);
    this._officialRoomEntryManager = new OfficialRoomEntryManager(this);
    this._roomEventViewCtrl = new RoomEventViewCtrl(this);
    this._roomEventInfoCtrl = new RoomEventInfoCtrl(this);
    this._roomFilterCtrl = new RoomFilterCtrl(this);
    this._enforceCategoryCtrl = new EnforceCategoryCtrl(this);
  }
  set oldNavigator(oldNavigator) {
    this._oldNavigator = oldNavigator;
  }
  get assets() {
    return this.requireOldNavigator().assets;
  }
  get windowManager() {
    return this._newNavigator().windowManager;
  }
  get data() {
    return this.requireOldNavigator().data;
  }
  get mainViewCtrl() {
    return this._fakeMainViewCtrl;
  }
  get tabs() {
    return this.requireOldNavigator().tabs;
  }
  get roomInfoViewCtrl() {
    return this._roomInfoViewCtrl;
  }
  get roomCreateViewCtrl() {
    return this._roomCreateViewCtrl;
  }
  get communication() {
    return this.requireOldNavigator().communication;
  }
  get roomSettingsCtrl() {
    return this._roomSettingsCtrl;
  }
  get sessionData() {
    return this.requireOldNavigator().sessionData;
  }
  get passwordInput() {
    return this.requireOldNavigator().passwordInput;
  }
  get doorbell() {
    return this._doorbell;
  }
  get roomEventViewCtrl() {
    return this._roomEventViewCtrl;
  }
  get localization() {
    return this.requireOldNavigator().localization;
  }
  get officialRoomEntryManager() {
    return this.requireOldNavigator().officialRoomEntryManager;
  }
  get toolbar() {
    return this.requireOldNavigator().toolbar;
  }
  get habboHelp() {
    return this.requireOldNavigator().habboHelp;
  }
  get roomEventInfoCtrl() {
    return this._roomEventInfoCtrl;
  }
  get roomFilterCtrl() {
    return this._roomFilterCtrl;
  }
  get roomSessionManager() {
    return this.requireOldNavigator().roomSessionManager;
  }
  get enforceCategoryCtrl() {
    return this._enforceCategoryCtrl;
  }
  get raidProtectionSettingsController() {
    return this._oldNavigator == null ? null : this._oldNavigator.raidProtectionSettingsController;
  }
  send(messageComposer, unused = false) {
    this.requireOldNavigator().send(messageComposer, unused);
  }
  getXmlWindow(name, layer = 1) {
    return this.requireOldNavigator().getXmlWindow(name, layer);
  }
  getText(key) {
    return this.requireOldNavigator().getText(key);
  }
  registerParameter(key, parameter, value, separator) {
    return this.requireOldNavigator().registerParameter(key, parameter, value, separator);
  }
  getButton(name, imageName, callback, x = 0, y = 0, id = 0) {
    return this.requireOldNavigator().getButton(name, imageName, callback, x, y, id);
  }
  refreshButton(parent, name, visible, callback, id, imageName) {
    this.requireOldNavigator().refreshButton(parent, name, visible, callback, id, imageName);
  }
  getButtonImage(name, suffix = "_png") {
    return this.requireOldNavigator().getButtonImage(name, suffix);
  }
  openCatalogClubPage(source) {
    this.requireOldNavigator().openCatalogClubPage(source);
  }
  openCatalogRoomAdsPage() {
    this.requireOldNavigator().openCatalogRoomAdsPage();
  }
  showFavouriteRooms() {
    this._newNavigator().performSearch("favorites");
  }
  showHistoryRooms() {
    this._newNavigator().performSearch("history");
  }
  showFrequentRooms() {
    this._newNavigator().performSearch("history_freq");
  }
  get tracking() {
    return this.requireOldNavigator().tracking;
  }
  goToMainView() {
    this._roomCreateViewCtrl.hide();
  }
  reportRoomFromWeb(globalRoomId, reportedName) {
    this.requireOldNavigator().enterRoomWebRequest(globalRoomId, true, reportedName ?? void 0);
  }
  goToRoom(roomId, closeMainView, password = "", resultIndex = -1, skipOpc = false) {
    this.requireOldNavigator().goToRoom(roomId, false, password, resultIndex, skipOpc);
  }
  isPerkAllowed(perk) {
    return this.requireOldNavigator().isPerkAllowed(perk);
  }
  trackGoogle(category, action, value = -1) {
    this.requireOldNavigator().trackGoogle(category, action);
  }
  getBoolean(propertyKey) {
    return this.requireOldNavigator().getBoolean(propertyKey);
  }
  getInteger(key, defaultValue) {
    return this.requireOldNavigator().getInteger(key, defaultValue);
  }
  get events() {
    return this._newNavigator().events;
  }
  goToHomeRoom() {
    this._newNavigator().goToHomeRoom();
    return true;
  }
  performTagSearch(tag) {
    this._newNavigator().performTagSearch(tag);
  }
  performTextSearch(text) {
    this._newNavigator().performTextSearch(text);
  }
  performGuildBaseSearch() {
    this._newNavigator().performSearch("groups");
  }
  performCompetitionRoomsSearch(goalId, pageIndex) {
    this._newNavigator().performSearch("competition");
  }
  showOwnRooms() {
    this._newNavigator().performSearch("myworld_view");
  }
  goToPrivateRoom(roomId) {
    this._newNavigator().goToRoom(roomId);
  }
  hasRoomRightsButIsNotOwner(roomId) {
    return this.requireOldNavigator().hasRoomRightsButIsNotOwner(roomId);
  }
  removeRoomRights(flatId) {
    this.requireOldNavigator().removeRoomRights(flatId);
  }
  goToRoomNetwork(roomId, useHomeRoom) {
    this.requireOldNavigator().goToRoomNetwork(roomId, useHomeRoom);
  }
  startRoomCreation() {
    this._newNavigator().createRoom();
  }
  openNavigator(position = null) {
    this._newNavigator().open();
  }
  closeNavigator() {
    this._newNavigator().close();
  }
  get homeRoomId() {
    return this.requireOldNavigator().homeRoomId;
  }
  get enteredGuestRoomData() {
    return this.requireOldNavigator().enteredGuestRoomData;
  }
  showToolbarHover(position) {}
  hideToolbarHover(delayed) {}
  toggleRoomInfoVisibility() {
    this._roomInfoViewCtrl.toggle();
  }
  canRateRoom() {
    return this.requireOldNavigator().canRateRoom();
  }
  queueInterface(interfaceId, callback) {
    return this._newNavigator().queueInterface(interfaceId, callback || void 0);
  }
  registerUpdateReceiver(receiver, priority) {
    this._newNavigator().registerUpdateReceiver(receiver, priority);
  }
  removeUpdateReceiver(receiver) {
    this._newNavigator().removeUpdateReceiver(receiver);
  }
  release(interfaceId) {
    return this._newNavigator().release(interfaceId);
  }
  dispose() {
    this._roomSettingsCtrl.dispose();
    this._roomInfoViewCtrl.dispose();
    this._roomCreateViewCtrl.dispose();
    this._passwordInput.dispose();
    this._doorbell.dispose();
    this._officialRoomEntryManager.dispose();
    this._roomEventViewCtrl.dispose();
    this._roomEventInfoCtrl.dispose();
    this._roomFilterCtrl.dispose();
    this._enforceCategoryCtrl = null;
    this._oldNavigator = null;
    this._habboNewNavigator = null;
  }
  get disposed() {
    return this._oldNavigator == null;
  }
  openCatalogRoomAdsExtendPage(name, description, expirationTime, categoryId) {
    this.requireOldNavigator().openCatalogRoomAdsExtendPage(name, description, expirationTime, categoryId);
  }
  getProperty(propertyKey) {
    return this.requireOldNavigator().getProperty(propertyKey);
  }
  trackNavigationDataPoint(type, action, extraString = "", extraInt = 0) {
    this.requireOldNavigator().trackNavigationDataPoint(type, action, extraString, extraInt);
  }
  isFavouriteRoom(roomId) {
    return this.requireOldNavigator().isFavouriteRoom(roomId);
  }
  isRoomHome(roomId) {
    return this.requireOldNavigator().isRoomHome(roomId);
  }
  get visibleEventCategories() {
    return this.requireOldNavigator().data.visibleEventCategories;
  }
  get roomSettingsControl() {
    return this.requireOldNavigator().roomSettingsCtrl;
  }
  _newNavigator() {
    if (!this._habboNewNavigator) throw new Error("LegacyNavigator has been disposed.");
    return this._habboNewNavigator;
  }
  requireOldNavigator() {
    if (!this._oldNavigator) throw new Error("LegacyNavigator old navigator is not available.");
    return this._oldNavigator;
  }
};
