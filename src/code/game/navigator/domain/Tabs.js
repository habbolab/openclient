var searchMsgSearch = 1;
var searchMsgTextSearch = 2;
var searchMsgOfficialRooms = 4;
var searchMsgCategories = 5;
var Tabs = class Tabs {
  constructor(navigator) {
    this._navigator = navigator;
    this._tabs.push(
      new NavigatorTab(
        this._navigator,
        Tabs.TAB_EVENTS,
        Tabs.SEARCHTYPE_TOP_PROMOTIONS,
        new EventsTabPageDecorator(this._navigator),
        searchMsgSearch,
      ),
    );
    this._tabs.push(
      new NavigatorTab(
        this._navigator,
        Tabs.TAB_CATEGORIES,
        Tabs.SEARCHTYPE_CATEGORIES,
        new CategoriesTabPageDecorator(this._navigator),
        searchMsgCategories,
      ),
    );
    this._tabs.push(
      new NavigatorTab(
        this._navigator,
        Tabs.TAB_ROOMS,
        Tabs.SEARCHTYPE_POPULAR_ROOMS,
        new RoomsTabPageDecorator(this._navigator),
        searchMsgSearch,
      ),
    );
    this._tabs.push(
      new NavigatorTab(
        this._navigator,
        Tabs.TAB_OFFICIAL,
        Tabs.SEARCHTYPE_OFFICIALROOMS,
        new OfficialTabPageDecorator(this._navigator),
        searchMsgOfficialRooms,
      ),
    );
    this._tabs.push(
      new NavigatorTab(
        this._navigator,
        Tabs.TAB_ME,
        Tabs.SEARCHTYPE_MY_ROOMS,
        new MyRoomsTabPageDecorator(this._navigator),
        searchMsgSearch,
      ),
    );
    this._tabs.push(
      new NavigatorTab(
        this._navigator,
        Tabs.TAB_SEARCH,
        Tabs.SEARCHTYPE_TEXT_SEARCH,
        new SearchTabPageDecorator(this._navigator),
        searchMsgTextSearch,
      ),
    );
    this.setSelectedTab(Tabs.TAB_EVENTS);
  }
  static {
    __name(this, "Tabs");
  }
  static TAB_EVENTS = 1;
  static TAB_ROOMS = 2;
  static TAB_ME = 3;
  static TAB_OFFICIAL = 4;
  static TAB_SEARCH = 5;
  static TAB_CATEGORIES = 6;
  static TAB_NAMES = {
    popular: Tabs.TAB_ROOMS,
    official: Tabs.TAB_OFFICIAL,
    me: Tabs.TAB_ME,
    events: Tabs.TAB_EVENTS,
    search: Tabs.TAB_SEARCH,
    categories: Tabs.TAB_CATEGORIES,
  };
  static SEARCHTYPE_POPULAR_ROOMS = 1;
  static SEARCHTYPE_ROOMS_WITH_HIGHEST_SCORE = 2;
  static SEARCHTYPE_MY_FRIENDS_ROOMS = 3;
  static SEARCHTYPE_ROOMS_WHERE_MY_FRIENDS_ARE = 4;
  static SEARCHTYPE_MY_ROOMS = 5;
  static SEARCHTYPE_MY_FAVOURITES = 6;
  static SEARCHTYPE_MY_HISTORY = 7;
  static SEARCHTYPE_TEXT_SEARCH = 8;
  static SEARCHTYPE_TAG_SEARCH = 9;
  static SEARCHTYPE_ROOM_NAME_SEARCH = 10;
  static SEARCHTYPE_OFFICIALROOMS = 11;
  static SEARCHTYPE_ROOM_ADS = 12;
  static SEARCHTYPE_GROUP_NAME_SEARCH = 13;
  static SEARCHTYPE_GUILD_BASES = 14;
  static SEARCHTYPE_COMPETITION_ROOMS = 15;
  static SEARCHTYPE_TOP_PROMOTIONS = 16;
  static SEARCHTYPE_NEW_ROOM_ADS = 17;
  static SEARCHTYPE_ROOMS_WITH_RIGHTS = 18;
  static SEARCHTYPE_MY_GUILD_BASES = 19;
  static SEARCHTYPE_BY_OWNER = 20;
  static SEARCHTYPE_CATEGORIES = 21;
  static SEARCHTYPE_RECOMMENDED_ROOMS = 22;
  static SEARCHTYPE_MY_FREQUENT_HISTORY = 23;
  _tabs = [];
  onFrontPage() {
    return this.getSelected()?.id === Tabs.TAB_OFFICIAL;
  }
  get tabs() {
    return this._tabs;
  }
  setSelectedTab(tabId) {
    let tab = this.getTab(tabId);
    if (tab != null) {
      this.clearSelected();
      tab.selected = true;
    }
  }
  getSelected() {
    for (let tab of this._tabs) if (tab.selected) return tab;
    return null;
  }
  getTab(tabId) {
    for (let tab of this._tabs) if (tab.id === tabId) return tab;
    return null;
  }
  clearSelected() {
    for (let tab of this._tabs) tab.selected = false;
  }
  static tabIdFromName(name, defaultTabId) {
    return Tabs.TAB_NAMES[name] ?? defaultTabId;
  }
};
