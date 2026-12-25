var FakeMainViewCtrl = class {
  static {
    __name(this, "FakeMainViewCtrl");
  }
  _habboNewNavigator;
  _oldNavigator;
  constructor(habboNewNavigator, oldNavigator) {
    this._habboNewNavigator = habboNewNavigator;
    this._oldNavigator = oldNavigator;
  }
  get disposed() {
    return this._habboNewNavigator == null && this._oldNavigator == null;
  }
  onNavigatorToolBarIconClick() {
    this._habboNewNavigator?.toggle();
  }
  dispose() {
    this._habboNewNavigator = null;
    this._oldNavigator = null;
  }
  open() {
    this._habboNewNavigator?.open();
  }
  isOpen() {
    return false;
  }
  close() {
    this._habboNewNavigator?.close();
  }
  get mainWindow() {
    return this._habboNewNavigator?.mainWindow ?? null;
  }
  refresh() {
    this._habboNewNavigator?.refresh();
  }
  reloadRoomList(searchType) {
    this._habboNewNavigator?.refresh();
    return true;
  }
  startSearch(tabId, searchType, searchFilter = "-1", unused = 1) {
    this._habboNewNavigator?.performSearch(this.getSearchCodeByLegacySearchType(searchType), searchFilter);
  }
  update(deltaTime) {}
  get searchInput() {
    return this._oldNavigator?.mainViewCtrl?.searchInput ?? null;
  }
  openAtPosition(position) {
    this._habboNewNavigator?.open();
  }
  get isPhaseOneNavigator() {
    return this._oldNavigator?.mainViewCtrl?.isPhaseOneNavigator ?? false;
  }
  getSearchCodeByLegacySearchType(searchType) {
    switch (searchType) {
      case Tabs.SEARCHTYPE_POPULAR_ROOMS:
        return "popular";
      case Tabs.SEARCHTYPE_ROOMS_WITH_HIGHEST_SCORE:
        return "highest_score";
      case Tabs.SEARCHTYPE_MY_FRIENDS_ROOMS:
        return "friends_rooms";
      case Tabs.SEARCHTYPE_ROOMS_WHERE_MY_FRIENDS_ARE:
        return "with_friends";
      case Tabs.SEARCHTYPE_MY_ROOMS:
        return "my";
      case Tabs.SEARCHTYPE_MY_FAVOURITES:
        return "favorites";
      case Tabs.SEARCHTYPE_MY_HISTORY:
        return "history";
      case Tabs.SEARCHTYPE_TEXT_SEARCH:
        return "query";
      case Tabs.SEARCHTYPE_TAG_SEARCH:
        return "query";
      case Tabs.SEARCHTYPE_ROOM_NAME_SEARCH:
        return "query";
      case Tabs.SEARCHTYPE_OFFICIALROOMS:
        return "official";
      case Tabs.SEARCHTYPE_ROOM_ADS:
        return "new_ads";
      case Tabs.SEARCHTYPE_GROUP_NAME_SEARCH:
        return "groups";
      case Tabs.SEARCHTYPE_GUILD_BASES:
        return "groups";
      case Tabs.SEARCHTYPE_COMPETITION_ROOMS:
        return "competition";
      case Tabs.SEARCHTYPE_TOP_PROMOTIONS:
        return "top_promotions";
      case Tabs.SEARCHTYPE_NEW_ROOM_ADS:
        return "new_ads";
      case Tabs.SEARCHTYPE_ROOMS_WITH_RIGHTS:
        return "with_rights";
      case Tabs.SEARCHTYPE_MY_GUILD_BASES:
        return "my_groups";
      case Tabs.SEARCHTYPE_BY_OWNER:
        return "query";
      case Tabs.SEARCHTYPE_CATEGORIES:
        return "all_categories";
      case Tabs.SEARCHTYPE_RECOMMENDED_ROOMS:
        return "recommended";
      case Tabs.SEARCHTYPE_MY_FREQUENT_HISTORY:
        return "history_freq";
      default:
        return "query";
    }
  }
};
