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
  send(messageComposer, t = false) {
    this.requireOldNavigator().send(messageComposer, t);
  }
  getXmlWindow(e, t = 1) {
    return this.requireOldNavigator().getXmlWindow(e, t);
  }
  getText(e) {
    return this.requireOldNavigator().getText(e);
  }
  registerParameter(e, t, r, a) {
    return this.requireOldNavigator().registerParameter(e, t, r, a);
  }
  getButton(e, t, callback, a = 0, s = 0, o = 0) {
    return this.requireOldNavigator().getButton(e, t, callback, a, s, o);
  }
  refreshButton(e, t, r, callback, s, o) {
    this.requireOldNavigator().refreshButton(e, t, r, callback, s, o);
  }
  getButtonImage(e, t = "_png") {
    return this.requireOldNavigator().getButtonImage(e, t);
  }
  openCatalogClubPage(e) {
    this.requireOldNavigator().openCatalogClubPage(e);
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
  reportRoomFromWeb(e, t) {
    this.requireOldNavigator().enterRoomWebRequest(e, true, t ?? void 0);
  }
  goToRoom(roomId, t, r = "", a = -1, s = false) {
    this.requireOldNavigator().goToRoom(roomId, false, r, a, s);
  }
  isPerkAllowed(e) {
    return this.requireOldNavigator().isPerkAllowed(e);
  }
  trackGoogle(e, t, r = -1) {
    this.requireOldNavigator().trackGoogle(e, t);
  }
  getBoolean(propertyKey) {
    return this.requireOldNavigator().getBoolean(propertyKey);
  }
  getInteger(e, t) {
    return this.requireOldNavigator().getInteger(e, t);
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
  performCompetitionRoomsSearch(e, t) {
    this._newNavigator().performSearch("competition");
  }
  showOwnRooms() {
    this._newNavigator().performSearch("myworld_view");
  }
  goToPrivateRoom(roomId) {
    this._newNavigator().goToRoom(roomId);
  }
  hasRoomRightsButIsNotOwner(e) {
    return this.requireOldNavigator().hasRoomRightsButIsNotOwner(e);
  }
  removeRoomRights(e) {
    this.requireOldNavigator().removeRoomRights(e);
  }
  goToRoomNetwork(e, t) {
    this.requireOldNavigator().goToRoomNetwork(e, t);
  }
  startRoomCreation() {
    this._newNavigator().createRoom();
  }
  openNavigator(e = null) {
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
  showToolbarHover(e) {}
  hideToolbarHover(e) {}
  toggleRoomInfoVisibility() {
    this._roomInfoViewCtrl.toggle();
  }
  canRateRoom() {
    return this.requireOldNavigator().canRateRoom();
  }
  queueInterface(e, callback) {
    return this._newNavigator().queueInterface(e, callback || void 0);
  }
  registerUpdateReceiver(receiver, priority) {
    this._newNavigator().registerUpdateReceiver(receiver, priority);
  }
  removeUpdateReceiver(receiver) {
    this._newNavigator().removeUpdateReceiver(receiver);
  }
  release(e) {
    return this._newNavigator().release(e);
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
  openCatalogRoomAdsExtendPage(e, t, r, a) {
    this.requireOldNavigator().openCatalogRoomAdsExtendPage(e, t, r, a);
  }
  getProperty(propertyKey) {
    return this.requireOldNavigator().getProperty(propertyKey);
  }
  trackNavigationDataPoint(e, t, r = "", a = 0) {
    this.requireOldNavigator().trackNavigationDataPoint(e, t, r, a);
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
