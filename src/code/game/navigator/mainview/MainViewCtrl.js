var MainViewCtrl = class MainViewCtrl {
  constructor(navigator) {
    this._navigator = navigator;
    this._popularTagsListCtrl = new PopularTagsListCtrl(this._navigator);
    this._guestRooms = new GuestRoomListCtrl(this._navigator, 0, false);
    this._officialRooms = new OfficialRoomListCtrl(this._navigator);
    this._roomAdListCtrl = new RoomAdListCtrl(this._navigator, 0, false);
    this._categoryListCtrl = new CategoryListCtrl(this._navigator);
    this._resizeTimer = new Timer(300, 1);
    this._resizeTimer.addEventListener(TimerEvent.TIMER, this.onResizeTimer);
  }
  static {
    __name(this, "MainViewCtrl");
  }
  static SEARCH_REQUEST_ROOMS = 1;
  static SEARCH_REQUEST_POPULAR_TAGS = 2;
  static SEARCH_REQUEST_OFFICIAL_ROOMS = 4;
  static SEARCH_REQUEST_NONE = 5;
  static BLEND_STAGE_FADING_OUT = 1;
  static BLEND_STAGE_LOADING = 2;
  static BLEND_STAGE_REFRESHING = 3;
  static BLEND_STAGE_FADING_IN = 4;
  static SCROLLBAR_WIDTH = 22;
  static PANIC_BUTTON_HEIGHT = 60;
  static DEFAULT_WINDOW_LOCATION = new FlashPoint(100, 10);
  _mainWindow = null;
  _content = null;
  _customContent = null;
  _customFooter = null;
  _listContent = null;
  _tabContext = null;
  _ignoreNextTabSelect = false;
  _blendStage = 0;
  _selectedTabChanged = true;
  _loadingTicks = 0;
  _loadingText = null;
  _lastFooterHeight = 0;
  _searchInput = null;
  _resizeTimer = null;
  _disposed = false;
  _windowToggle = null;
  _isPhaseOneNavigator = false;
  _popularTagsListCtrl;
  _guestRooms;
  _officialRooms;
  _roomAdListCtrl;
  _categoryListCtrl;
  get disposed() {
    return this._disposed;
  }
  get mainWindow() {
    return this._mainWindow;
  }
  get searchInput() {
    return this._searchInput;
  }
  get isPhaseOneNavigator() {
    return this._isPhaseOneNavigator;
  }
  onNavigatorToolBarIconClick() {
    if (this._mainWindow == null) {
      this.reloadData();
      return;
    }
    if (this._windowToggle == null || this._windowToggle.disposed) {
      this._windowToggle = new WindowToggle(this._mainWindow, this._mainWindow.desktop, this.reloadData, this.close);
    }
    this._windowToggle.toggle();
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._navigator = null;
      this._mainWindow?.dispose();
      this._mainWindow = null;
      this._windowToggle?.dispose();
      this._windowToggle = null;
      this._content?.dispose();
      this._content = null;
      if (this._resizeTimer != null) {
        this._resizeTimer.removeEventListener(TimerEvent.TIMER, this.onResizeTimer);
        this._resizeTimer.reset();
        this._resizeTimer = null;
      }
      this._popularTagsListCtrl.dispose();
      this._guestRooms.dispose();
      this._officialRooms.dispose();
      this._roomAdListCtrl.dispose();
      this._searchInput?.dispose();
      this._searchInput = null;
    }
  }
  open() {
    if (this._mainWindow == null) {
      this.prepare();
    }
    this.refresh();
    if (this._mainWindow != null) {
      this._mainWindow.visible = true;
      this._mainWindow.y = Math.max(this._mainWindow.y, MainViewCtrl.PANIC_BUTTON_HEIGHT);
      this._mainWindow.activate();
    }
  }
  isOpen() {
    return this._mainWindow != null && this._mainWindow.visible;
  }
  close() {
    if (this._mainWindow != null) {
      this._searchInput?.dispose();
      this._searchInput = null;
      this._windowToggle?.dispose();
      this._windowToggle = null;
      this._mainWindow.dispose();
      this._mainWindow = null;
      this._tabContext = null;
      this._content = null;
      this._customContent = null;
      this._listContent = null;
      this._customFooter = null;
      this._loadingText = null;
      this._popularTagsListCtrl.content = null;
      this._guestRooms.content = null;
      this._officialRooms.content = null;
      this._categoryListCtrl.content = null;
      this._roomAdListCtrl.content = null;
      this._lastFooterHeight = 0;
    }
  }
  refresh() {
    if (
      this._mainWindow == null ||
      this._customContent == null ||
      this._customFooter == null ||
      this._listContent == null ||
      this._content == null
    )
      return;
    this.refreshTab();
    this.refreshCustomContent();
    this.refreshListContent(true);
    this.refreshFooter();
    this._customContent.height = NavigatorUtil.getLowestPoint(this._customContent);
    this._customFooter.height = NavigatorUtil.getLowestPoint(this._customFooter);
    let previousListY = this._listContent.y;
    NavigatorUtil.moveChildrenToColumn(this._content, ["custom_content", "list_content"], this._customContent.y, 8);
    this._listContent.height =
      this._listContent.height +
      previousListY -
      this._listContent.y -
      this._customFooter.height +
      this._lastFooterHeight;
    NavigatorUtil.moveChildrenToColumn(this._content, ["list_content", "custom_footer"], this._listContent.y, 0);
    this._lastFooterHeight = this._customFooter.height;
    this.onResizeTimer();
  }
  reloadRoomList(searchType) {
    ErrorReportStorage.addDebugData("MainViewCtrl", "Reloading RoomList");
    if (
      this.isOpen() &&
      this._navigator?.data.guestRoomSearchResults != null &&
      this._navigator.data.guestRoomSearchResults.searchType === searchType
    ) {
      let selected = this._navigator.tabs.getSelected();
      if (selected != null) {
        this.startSearch(selected.id, searchType, "");
      }
      return true;
    }
    return false;
  }
  startSearch(tabId, searchType, searchParam = "-1", requestType = MainViewCtrl.SEARCH_REQUEST_ROOMS) {
    let navigator = this._navigator;
    if (navigator == null) return;
    let selected = navigator.tabs.getSelected();
    navigator.tabs.setSelectedTab(tabId);
    let newSelected = navigator.tabs.getSelected();
    if (!(selected == null || newSelected == null)) {
      ErrorReportStorage.addDebugData("StartSearch", `Start search ${selected.id} => ${newSelected.id}`);
      if (this._isPhaseOneNavigator && searchParam.startsWith("#")) {
        searchType = Tabs.SEARCHTYPE_TAG_SEARCH;
        searchParam = searchParam.substring(1);
      }
      this._selectedTabChanged = selected !== newSelected;
      if (selected !== newSelected) {
        newSelected.tabPageDecorator.tabSelected();
      }
      navigator.data.startLoading();
      if (requestType === MainViewCtrl.SEARCH_REQUEST_ROOMS) {
        let searchMsg = this.getSearchMsg(searchType, searchParam);
        if (searchMsg != null) {
          navigator.send(searchMsg);
        }
      } else if (requestType === MainViewCtrl.SEARCH_REQUEST_POPULAR_TAGS) {
        navigator.send(new GetPopularRoomTagsMessageComposer());
      } else {
        requestType === MainViewCtrl.SEARCH_REQUEST_NONE ||
          navigator.send(new GetOfficialRoomsMessageComposer(navigator.data.adIndex));
      }
      if (this.isOpen()) {
        this._blendStage = MainViewCtrl.BLEND_STAGE_FADING_OUT;
      } else {
        this.open();
        this._blendStage = MainViewCtrl.BLEND_STAGE_LOADING;
        if (this._listContent != null) {
          this._listContent.blend = 0;
        }
        if (this._customContent?.visible) {
          this._customContent.blend = 0;
          if (this._customFooter != null) {
            this._customFooter.blend = 0;
          }
        }
      }
      this._loadingTicks = 0;
      navigator.registerUpdateReceiver(this, 2);
      this.sendTrackingEvent(searchType);
      navigator.data.competitionRoomsData = null;
      if (
        this._isPhaseOneNavigator &&
        this.searchInput != null &&
        searchParam !== "-1" &&
        searchType !== Tabs.SEARCHTYPE_POPULAR_ROOMS
      ) {
        this.searchInput.setText(searchParam, searchType);
      }
    }
  }
  update(deltaTime) {
    if (this._listContent == null || this._navigator == null) return;
    let blendStep = deltaTime / 150;
    if (this._blendStage === MainViewCtrl.BLEND_STAGE_FADING_OUT) {
      let newBlend = Math.min(1, Math.max(0, this._listContent.blend - blendStep));
      this._listContent.blend = newBlend;
      if (this._customContent != null) {
        this._customContent.blend = this._selectedTabChanged ? newBlend : 1;
      }
      if (this._customFooter != null) {
        this._customFooter.blend = this._selectedTabChanged ? newBlend : 1;
      }
      if (newBlend === 0) {
        this._blendStage = MainViewCtrl.BLEND_STAGE_LOADING;
      }
    } else if (this._blendStage === MainViewCtrl.BLEND_STAGE_LOADING) {
      if (this._loadingTicks % 10 === 1 && this._loadingText != null) {
        this._loadingText.visible = !this._loadingText.visible;
      }
      this._loadingTicks++;
      if (!this._navigator.data.isLoading()) {
        this._blendStage = MainViewCtrl.BLEND_STAGE_REFRESHING;
      }
    } else if (this._blendStage === MainViewCtrl.BLEND_STAGE_REFRESHING) {
      this.refresh();
      this._blendStage = MainViewCtrl.BLEND_STAGE_FADING_IN;
    } else {
      if (this._loadingText != null) {
        this._loadingText.visible = false;
      }
      let newBlend = Math.min(1, Math.max(0, this._listContent.blend + blendStep));
      this._listContent.blend = newBlend;
      if (this._customContent != null) {
        this._customContent.blend = this._selectedTabChanged ? newBlend : 1;
      }
      if (this._customFooter != null) {
        this._customFooter.blend = this._selectedTabChanged ? newBlend : 1;
      }
      if (this._listContent.blend >= 1) {
        this._navigator.removeUpdateReceiver(this);
      }
    }
  }
  openAtPosition(position) {
    this.reloadData();
    if (this._mainWindow != null) {
      if (position != null) {
        this._mainWindow.position = position;
      } else {
        if (this._mainWindow.position.x === 0) {
          this._mainWindow.position = this.DEFAULT_VIEW_LOCATION();
        }
      }
    }
  }
  reloadData = __name(() => {
    this._navigator?.tabs.getSelected()?.tabPageDecorator.navigatorOpenedWhileInTab();
  }, "reloadData");
  prepare() {
    let navigator = this._navigator;
    if (navigator == null) return;
    let boolean = navigator.getBoolean("eventinfo.enabled");
    let categoriesEnabled = false;
    this._mainWindow = navigator.getXmlWindow("grs_main_window_new");
    if (this._mainWindow == null) throw new Error("Failed to build grs_main_window_new");
    this._tabContext = this._mainWindow.findChildByName("tab_context");
    this._content = this._mainWindow.findChildByName("tab_content");
    this._customContent = this._mainWindow.findChildByName("custom_content");
    this._listContent = this._mainWindow.findChildByName("list_content");
    this._customFooter = this._mainWindow.findChildByName("custom_footer");
    this._loadingText = this._mainWindow.findChildByName("loading_text");
    this._mainWindow.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
    this._mainWindow.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onWindowResized);
    if (this._tabContext != null && (!boolean || !this._isPhaseOneNavigator)) {
      let removedTabItems = [];
      for (; this._tabContext.numTabItems > 0;) {
        let tabItem = this._tabContext.getTabItemAt(0);
        if (tabItem == null) break;
        removedTabItems.push(tabItem);
        this._tabContext.removeTabItem(tabItem);
      }
      for (let tabItem of removedTabItems)
        if (!(
          (tabItem.id === Tabs.TAB_EVENTS && !boolean) ||
          (tabItem.id === Tabs.TAB_CATEGORIES && !categoriesEnabled)
        )) {
          this._tabContext.addTabItem(tabItem);
        }
    }
    if (this._tabContext != null)
      for (let tab of navigator.tabs.tabs) {
        let tabItemByID = this._tabContext.getTabItemByID(tab.id);
        if (tabItemByID != null) {
          tabItemByID.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onTabSelected);
          tab.button = tabItemByID;
        }
      }
    this._mainWindow.scaler?.setParamFlag(HabboWindowParam.MOUSE_SCALING_TRIGGER_MASK, false);
    this._mainWindow.scaler?.setParamFlag(HabboWindowParam.VERTICAL_MOUSE_SCALING_TRIGGER, true);
    this._mainWindow.position = this.DEFAULT_VIEW_LOCATION();
    this.createSearchInput();
  }
  createSearchInput() {
    if (this._mainWindow == null) return;
    let containerName = "search_header";
    if (this._searchInput == null) {
      let searchHeader = this._mainWindow.findChildByName(containerName);
      if (searchHeader != null) {
        this._searchInput = new TextSearchInputs(this._navigator, searchHeader);
      }
    }
    let searchHeader = this._mainWindow.findChildByName(containerName);
    if (searchHeader != null) {
      searchHeader.visible = true;
    }
  }
  refreshTab() {
    let selected = this._navigator?.tabs.getSelected();
    let selectedButton = this._tabContext?.selector?.getSelected() ?? null;
    if (selected?.button != null && selected.button !== selectedButton) {
      this._ignoreNextTabSelect = true;
      this._tabContext?.selector?.setSelected(selected.button);
    }
  }
  refreshCustomContent() {
    if (this._customContent == null || this._navigator == null) return;
    NavigatorUtil.hideChildren(this._customContent);
    this._navigator.tabs.getSelected()?.tabPageDecorator.refreshCustomContent(this._customContent);
    if (NavigatorUtil.hasVisibleChildren(this._customContent)) {
      this._customContent.visible = true;
    } else {
      this._customContent.visible = false;
      this._customContent.blend = 1;
    }
  }
  refreshFooter() {
    if (this._customFooter == null || this._navigator == null) return;
    NavigatorUtil.hideChildren(this._customFooter);
    this._navigator.tabs.getSelected()?.tabPageDecorator.refreshFooter(this._customFooter);
    this._customFooter.visible = NavigatorUtil.hasVisibleChildren(this._customFooter);
  }
  refreshListContent(doRefresh) {
    if (this._listContent == null || this._navigator == null) return;
    NavigatorUtil.hideChildren(this._listContent);
    let selected = this._navigator.tabs.getSelected();
    if (selected == null) return;
    let showRoomAds =
      this._navigator.data.guestRoomSearchArrived && selected.defaultSearchType === Tabs.SEARCHTYPE_TOP_PROMOTIONS;
    this.refreshRoomAds(doRefresh, showRoomAds);
    this.refreshGuestRooms(doRefresh, !showRoomAds);
    this.refreshPopularTags(doRefresh, this._navigator.data.popularTagsArrived);
    this.refreshOfficialRooms(doRefresh, this._navigator.data.officialRoomsArrived);
  }
  refreshGuestRooms(doRefresh, show) {
    this.refreshList(doRefresh, show, this._guestRooms, "guest_rooms");
  }
  refreshPopularTags(doRefresh, show) {
    this.refreshList(doRefresh, show, this._popularTagsListCtrl, "popular_tags");
  }
  refreshOfficialRooms(doRefresh, show) {
    this.refreshList(doRefresh, show, this._officialRooms, "official_rooms");
  }
  refreshRoomAds(doRefresh, show) {
    this.refreshList(doRefresh, show, this._roomAdListCtrl, "room_ads");
  }
  refreshCategoryList(doRefresh, show) {
    this.refreshList(doRefresh, show, this._categoryListCtrl, "categories_container");
  }
  refreshList(doRefresh, show, viewCtrl, containerName) {
    if (!(!show || this._listContent == null)) {
      if (viewCtrl.content == null) {
        viewCtrl.content = this._listContent.findChildByName(containerName);
      }
      if (doRefresh) {
        viewCtrl.refresh();
      }
      if (viewCtrl.content != null) {
        viewCtrl.content.visible = true;
      }
    }
  }
  onWindowClose = __name((event) => {
    this.close();
  }, "onWindowClose");
  onTabSelected = __name((event) => {
    let target = event.target;
    if (target == null || this._navigator == null) return;
    if (this._ignoreNextTabSelect) {
      this._ignoreNextTabSelect = false;
      return;
    }
    let tab = this._navigator.tabs.getTab(target.id);
    if (tab != null)
      switch ((tab.sendSearchRequest(), tab.id)) {
        case Tabs.TAB_EVENTS:
          this._navigator.events.dispatchEvent?.(
            new FlashEvent(HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_EVENTS),
          );
          this._navigator.send(new RoomAdEventTabViewedComposer());
          break;
        case Tabs.TAB_ME:
          this._navigator.events.dispatchEvent?.(
            new FlashEvent(HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_ME),
          );
          break;
        case Tabs.TAB_OFFICIAL:
          this._navigator.events.dispatchEvent?.(
            new FlashEvent(HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_OFFICIAL),
          );
          break;
        case Tabs.TAB_ROOMS:
          this._navigator.events.dispatchEvent?.(
            new FlashEvent(HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_ROOMS),
          );
          break;
        case Tabs.TAB_SEARCH:
          this._navigator.events.dispatchEvent?.(
            new FlashEvent(HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCH),
          );
          break;
        case Tabs.TAB_CATEGORIES:
          this._navigator.events.dispatchEvent?.(
            new FlashEvent(HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_CATEGORIES),
          );
          break;
      }
  }, "onTabSelected");
  sendTrackingEvent(searchType) {
    if (this._navigator != null)
      switch (searchType) {
        case Tabs.SEARCHTYPE_MY_FAVOURITES:
          this._navigator.events.dispatchEvent?.(
            new FlashEvent(HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_MY_FAVOURITES),
          );
          break;
        case Tabs.SEARCHTYPE_MY_FRIENDS_ROOMS:
          this._navigator.events.dispatchEvent?.(
            new FlashEvent(HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_MY_FRIENDS_ROOMS),
          );
          break;
        case Tabs.SEARCHTYPE_MY_HISTORY:
          this._navigator.events.dispatchEvent?.(
            new FlashEvent(HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_MY_HISTORY),
          );
          break;
        case Tabs.SEARCHTYPE_MY_ROOMS:
          this._navigator.events.dispatchEvent?.(
            new FlashEvent(HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_MY_ROOMS),
          );
          break;
        case Tabs.SEARCHTYPE_OFFICIALROOMS:
          this._navigator.events.dispatchEvent?.(
            new FlashEvent(HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_OFFICIALROOMS),
          );
          break;
        case Tabs.SEARCHTYPE_POPULAR_ROOMS:
          this._navigator.events.dispatchEvent?.(
            new FlashEvent(HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_POPULAR_ROOMS),
          );
          break;
        case Tabs.SEARCHTYPE_ROOMS_WHERE_MY_FRIENDS_ARE:
          this._navigator.events.dispatchEvent?.(
            new FlashEvent(
              HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_ROOMS_WHERE_MY_FRIENDS_ARE,
            ),
          );
          break;
        case Tabs.SEARCHTYPE_ROOMS_WITH_HIGHEST_SCORE:
          this._navigator.events.dispatchEvent?.(
            new FlashEvent(
              HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_ROOMS_WITH_HIGHEST_SCORE,
            ),
          );
          break;
        case Tabs.SEARCHTYPE_TAG_SEARCH:
          this._navigator.events.dispatchEvent?.(
            new FlashEvent(HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_TAG_SEARCH),
          );
          break;
        case Tabs.SEARCHTYPE_TEXT_SEARCH:
          this._navigator.events.dispatchEvent?.(
            new FlashEvent(HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_TEXT_SEARCH),
          );
          break;
        case Tabs.SEARCHTYPE_MY_FREQUENT_HISTORY:
          this._navigator.events.dispatchEvent?.(
            new FlashEvent(HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_MY_FREQUENT_HISTORY),
          );
          break;
      }
  }
  getSearchMsg(searchType, searchParam) {
    let adIndex = this._navigator?.data.adIndex ?? 0;
    switch (searchType) {
      case Tabs.SEARCHTYPE_MY_FAVOURITES:
        return new MyFavouriteRoomsSearchMessageComposer();
      case Tabs.SEARCHTYPE_MY_FRIENDS_ROOMS:
        return new MyFriendsRoomsSearchMessageComposer();
      case Tabs.SEARCHTYPE_MY_HISTORY:
        return new MyRoomHistorySearchMessageComposer();
      case Tabs.SEARCHTYPE_MY_ROOMS:
        return new MyRoomsSearchMessageComposer();
      case Tabs.SEARCHTYPE_POPULAR_ROOMS:
        return new PopularRoomsSearchMessageComposer(searchParam, adIndex);
      case Tabs.SEARCHTYPE_ROOMS_WHERE_MY_FRIENDS_ARE:
        return new RoomsWhereMyFriendsAreSearchMessageComposer();
      case Tabs.SEARCHTYPE_ROOMS_WITH_HIGHEST_SCORE:
        return new RoomsWithHighestScoreSearchMessageComposer(adIndex);
      case Tabs.SEARCHTYPE_TAG_SEARCH:
        return new RoomTextSearchMessageComposer(`tag:${searchParam}`);
      case Tabs.SEARCHTYPE_TEXT_SEARCH:
        return new RoomTextSearchMessageComposer(searchParam);
      case Tabs.SEARCHTYPE_GROUP_NAME_SEARCH:
        return new RoomTextSearchMessageComposer(`group:${searchParam}`);
      case Tabs.SEARCHTYPE_ROOM_NAME_SEARCH:
        return new RoomTextSearchMessageComposer(`roomname:${searchParam}`);
      case Tabs.SEARCHTYPE_GUILD_BASES:
        return new GuildBaseSearchMessageComposer(adIndex);
      case Tabs.SEARCHTYPE_COMPETITION_ROOMS: {
        let competitionRoomsData = this._navigator?.data.competitionRoomsData ?? null;
        return competitionRoomsData == null
          ? null
          : new CompetitionRoomsSearchMessageComposer(competitionRoomsData.goalId, competitionRoomsData.pageIndex);
      }
      case Tabs.SEARCHTYPE_TOP_PROMOTIONS:
      case Tabs.SEARCHTYPE_NEW_ROOM_ADS:
        return new RoomAdSearchMessageComposer(adIndex, searchType);
      case Tabs.SEARCHTYPE_ROOMS_WITH_RIGHTS:
        return new MyRoomRightsSearchMessageComposer();
      case Tabs.SEARCHTYPE_MY_GUILD_BASES:
        return new MyGuildBasesSearchMessageComposer();
      case Tabs.SEARCHTYPE_BY_OWNER:
        return new RoomTextSearchMessageComposer(`owner:${searchParam}`);
      case Tabs.SEARCHTYPE_RECOMMENDED_ROOMS:
        return new MyRecommendedRoomsMessageComposer();
      case Tabs.SEARCHTYPE_MY_FREQUENT_HISTORY:
        return new MyFrequentRoomHistorySearchMessageComposer();
      default:
        return null;
    }
  }
  onWindowResized = __name((event) => {
    if (!(event.target !== this._mainWindow || this._resizeTimer == null || this._resizeTimer.running)) {
      this._resizeTimer.reset();
      this._resizeTimer.start();
    }
  }, "onWindowResized");
  onResizeTimer = __name((event) => {
    MainViewCtrl.refreshScrollbar(this._popularTagsListCtrl, false);
    MainViewCtrl.refreshScrollbar(this._guestRooms, false);
    MainViewCtrl.refreshScrollbar(this._roomAdListCtrl, false);
    this._navigator?.isPerkAllowed?.("NAVIGATOR_PHASE_ONE_2014");
  }, "onResizeTimer");
  DEFAULT_VIEW_LOCATION() {
    return new FlashPoint(MainViewCtrl.DEFAULT_WINDOW_LOCATION.x, MainViewCtrl.DEFAULT_WINDOW_LOCATION.y);
  }
  static refreshScrollbar(viewCtrl, unused) {
    if (viewCtrl.content == null || !viewCtrl.content.visible) return;
    let itemList = viewCtrl.content.findChildByName("item_list");
    let scroller = viewCtrl.content.findChildByName("scroller");
    if (itemList == null || scroller == null) return;
    let needsScrollbar = itemList.scrollableRegion.height > itemList.height;
    if (scroller.visible) {
      if (!needsScrollbar) {
        scroller.visible = false;
        itemList.width += MainViewCtrl.SCROLLBAR_WIDTH;
      }
    } else {
      if (needsScrollbar) {
        scroller.visible = true;
        itemList.width -= MainViewCtrl.SCROLLBAR_WIDTH;
      }
    }
  }
  static stretchNewEntryIfNeeded(viewCtrl, entry) {
    let scroller = viewCtrl.content?.findChildByName("scroller");
    if (!(scroller == null || scroller.visible)) {
      entry.width += MainViewCtrl.SCROLLBAR_WIDTH;
    }
  }
};
