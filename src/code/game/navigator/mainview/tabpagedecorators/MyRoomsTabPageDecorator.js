var MyRoomsTabPageDecorator = class MyRoomsTabPageDecorator {
  constructor(navigator) {
    this._navigator = navigator;
  }
  static {
    __name(this, "MyRoomsTabPageDecorator");
  }
  _filter = null;
  refreshCustomContent(container) {
    let childByName = container.getChildByName("me_header");
    if (childByName != null) {
      if (this._filter == null || this._filter.disposed) {
        this._filter = childByName.findChildByName("meSubNavi");
        this.prepareSubNavi();
        this._filter?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onFilterSelected);
      }
      childByName.visible = true;
    }
  }
  tabSelected() {
    if (this._filter != null && !this._filter.disposed) {
      this._filter.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onFilterSelected);
      this._filter.selection = 0;
      this._filter.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onFilterSelected);
    }
  }
  refreshFooter(container) {
    let childByName = container.getChildByName("me_footer");
    childByName?.findChildByName("create_room_but")?.addEventListener(WindowMouseEvent.CLICK, this.onCreateRoomClick);
    if (childByName != null) {
      this._navigator.refreshButton(childByName, "create_room", true, null, 0);
      childByName.visible = true;
    }
  }
  navigatorOpenedWhileInTab() {
    this.startSearch();
  }
  get filterCategory() {
    return this._filter == null || this._filter.disposed
      ? null
      : this._filter.enumerateSelection()[this._filter.selection];
  }
  setSubSelection(searchType) {
    if (this._filter == null || this._filter.disposed) return;
    let subItems = MyRoomsTabPageDecorator.getSubItems();
    for (let i = 0; i < this._filter.numMenuItems; i++)
      if (subItems[i]?.[0] === searchType) {
        this._filter.selection = i;
        return;
      }
    this._filter.selection = 0;
  }
  processSearchParam(searchParam) {
    return searchParam;
  }
  onCreateRoomClick = __name((event) => {
    this._navigator.send(new CanCreateRoomMessageComposer());
  }, "onCreateRoomClick");
  prepareSubNavi() {
    if (!(this._filter == null || this._filter.disposed)) {
      this._filter.populate(
        MyRoomsTabPageDecorator.getSubItems().map((subItem) => this._navigator.getText(subItem[1])),
      );
      this._filter.selection = 0;
    }
  }
  onFilterSelected = __name((...args) => {
    this.startSearch();
    let target = args[0].target;
    if (target != null) {
      let menu = target;
      this._navigator.trackNavigationDataPoint(menu.enumerateSelection()[menu.selection], "category.view");
    }
  }, "onFilterSelected");
  startSearch() {
    let selection = this._filter == null || this._filter.disposed ? 0 : this._filter.selection;
    this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_ME, this.getSearchTypeForIndex(selection));
  }
  getSearchTypeForIndex(index) {
    let subItems = MyRoomsTabPageDecorator.getSubItems();
    return index <= subItems.length ? subItems[index][0] : subItems[0][0];
  }
  static getSubItems() {
    return [
      [Tabs.SEARCHTYPE_MY_ROOMS, "navigator.navisel.myrooms"],
      [Tabs.SEARCHTYPE_ROOMS_WHERE_MY_FRIENDS_ARE, "navigator.navisel.wherearemyfriends"],
      [Tabs.SEARCHTYPE_MY_FRIENDS_ROOMS, "navigator.navisel.myfriendsrooms"],
      [Tabs.SEARCHTYPE_ROOMS_WITH_RIGHTS, "navigator.navisel.roomswithrights"],
      [Tabs.SEARCHTYPE_MY_GUILD_BASES, "navigator.navisel.mygroups"],
      [Tabs.SEARCHTYPE_MY_FAVOURITES, "navigator.navisel.myfavourites"],
      [Tabs.SEARCHTYPE_MY_HISTORY, "navigator.navisel.visitedrooms"],
      [Tabs.SEARCHTYPE_MY_FREQUENT_HISTORY, ""],
    ];
  }
};
