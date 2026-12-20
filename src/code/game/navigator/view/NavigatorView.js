var NavigatorView = class NavigatorView {
  static {
    __name(this, "NavigatorView");
  }
  static POPUP_HIDE_DELAY_MS = 4e3;
  static MAX_WINDOW_WIDTH = 578;
  static STARTING_TAB_POSITION = 115;
  static RIGHT_PANE_COLLAPSED_X = 7;
  static LEFT_PANE_HIDE_MARGIN = 7;
  _navigator;
  _liftedRoomsView = null;
  _quickLinksView = null;
  _searchView = null;
  _blockResultsView = null;
  _roomEntryElementFactory = null;
  _categoryElementFactory = null;
  _topViewSelector = null;
  _roomInfoPopup = null;
  _eventInfoPopup = null;
  _groupInfoPopup = null;
  _contextMenu = null;
  _window = null;
  _isBusy = false;
  _lastWindowPreferencesSaveTime = getTimer();
  _savedWindowX = -1;
  _savedWindowY = -1;
  _lastWindowWidth = -1;
  _savedWindowHeight = -1;
  _lastLeftPaneHidden = false;
  _waitingForGroupDetails = -1;
  _popupHideCountdownMs = NavigatorView.POPUP_HIDE_DELAY_MS;
  _roomInfoBubbleShown = false;
  _rightPaneCollapsedX = 0;
  _rightPaneExpandedX = 0;
  _widgetSlotsCenterRight = null;
  _leftPaneMargin = 0;
  roomInfoGlobalRectangle = new FlashRectangle();
  constructor(navigator) {
    this._navigator = navigator;
  }
  set visible(isVisible) {
    if (isVisible && this._navigator.isReady) {
      if (this._roomEntryElementFactory == null) {
        this._roomEntryElementFactory = new RoomEntryElementFactory(this._navigator);
      }
      if (this._categoryElementFactory == null) {
        this._categoryElementFactory = new CategoryElementFactory(this._navigator, this._roomEntryElementFactory);
      }
      this.createSubViews();
      if (this._window == null) {
        this.createMainWindow();
        this._navigator.registerUpdateReceiver(this, 1e3);
        this._quickLinksView?.setQuickLinks(this._navigator.contextContainer.savedSearches);
      }
      if (this._navigator.currentResults != null) {
        this.onSearchResults(this._navigator.currentResults);
      } else {
        if (!this._isBusy) {
          this._navigator.performSearch(ViewMode.OFFICIAL_VIEW_CODE);
        }
      }
      this._window?.activate();
    } else {
      if (this._roomInfoPopup) {
        this._roomInfoPopup.show(false);
      }
    }
    if (this._window) {
      this._window.visible = isVisible;
    }
  }
  get visible() {
    return this._window?.visible ?? false;
  }
  setInitialWindowDimensions(savedWindowX, savedWindowY, savedWindowHeight, lastLeftPaneHidden, s) {
    if (this._window) {
      this.setLeftPaneVisibility(!lastLeftPaneHidden);
      this._window.x = savedWindowX;
      this._window.y = savedWindowY;
      this._window.height = savedWindowHeight;
    } else {
      this._savedWindowX = savedWindowX;
      this._savedWindowY = savedWindowY;
      this._savedWindowHeight = savedWindowHeight;
      this._lastLeftPaneHidden = lastLeftPaneHidden;
    }
  }
  onSavedSearches(event) {
    this._quickLinksView?.setQuickLinks(event);
  }
  onSearchResults(searchResultContainer, t = "") {
    if (!(
      this._navigator.newResultsRendered ||
      !this._roomEntryElementFactory ||
      !this._blockResultsView ||
      !this._window
    )) {
      this._roomEntryElementFactory.viewMode = ViewMode.getViewMode(searchResultContainer.searchCodeOriginal);
      this._blockResultsView.displayCurrentResults();
      if (this._navigator.contextContainer.hasContextFor(searchResultContainer.searchCodeOriginal)) {
        let index = this._navigator.contextContainer
          .getTopLevelSearches()
          .indexOf(searchResultContainer.searchCodeOriginal);
        if (index !== -1) {
          this._topViewSelector?.selectTabByIndex(index);
        }
      }
      this.requireChild("create_room").procedure = this.wrapProcedure(this.createRoomProcedure.bind(this));
      this.requireChild("random_room_border").visible = false;
      this.requireChild("promote_room_border").visible = false;
      if (
        searchResultContainer.searchCodeOriginal === ViewMode.ROOM_ADS_VIEW_CODE ||
        searchResultContainer.searchCodeOriginal === ViewMode.MYWORLD_VIEW_CODE
      ) {
        this.requireChild("promote_room_border").visible = true;
        this.requireChild("promote_room").procedure = this.wrapProcedure(this.promoteRoomProcedure.bind(this));
      } else {
        this.requireChild("random_room_border").visible = true;
        this.requireChild("random_room").procedure = this.wrapProcedure(this.randomRoomProcedure.bind(this));
      }
      this._searchView?.setTextAndSearchModeFromFilter(searchResultContainer.filteringData, t);
      this._navigator.newResultsRendered = true;
      this.isBusy = false;
      this._roomInfoPopup?.show(false);
    }
  }
  getCurrentFilterText() {
    return this._searchView?.currentInput ?? null;
  }
  refreshLiftedRooms() {
    this._liftedRoomsView?.refresh();
  }
  showRoomInfoBubbleAt(guestRoomData, anchorX, anchorY, a = false) {
    this._roomInfoBubbleShown = true;
    if (this._window) {
      if (!this._roomInfoPopup) {
        this._roomInfoPopup = new RoomInfoPopup(this._navigator);
      }
      if (this._roomInfoPopup.visible && !a) {
        this._roomInfoPopup.show(false);
      } else {
        this._roomInfoPopup.setData(guestRoomData);
        if (
          guestRoomData.habboGroupId !== 0 &&
          this._navigator.getCachedGroupDetails(guestRoomData.habboGroupId) == null
        ) {
          this._navigator.getGuildInfo(guestRoomData.habboGroupId, false);
          this._waitingForGroupDetails = guestRoomData.habboGroupId;
        }
        this._roomInfoPopup.showAt(true, anchorX, anchorY);
        this._navigator.trackEventLog("browse.openroominfo", "Results", guestRoomData.roomName, guestRoomData.flatId);
        this._popupHideCountdownMs = NavigatorView.POPUP_HIDE_DELAY_MS;
      }
    }
  }
  get mainWindow() {
    return this._window;
  }
  set isBusy(isBusy) {
    if (this._window) {
      this._window.caption = isBusy ? "${navigator.title.is.busy}" : "${navigator.title}";
      this.requireChild("search_waiting_for_results_mask").visible = isBusy;
    }
    this._isBusy = isBusy;
  }
  get isBusy() {
    return this._isBusy;
  }
  setLeftPaneVisibility(isVisible) {
    if (!this._window || !this._widgetSlotsCenterRight) return;
    let leftPane = this.requireChild("left_pane");
    if (leftPane.visible === isVisible) return;
    let paneShift = this._rightPaneExpandedX - this._leftPaneMargin + NavigatorView.LEFT_PANE_HIDE_MARGIN;
    this._widgetSlotsCenterRight.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_FIXED, true);
    this._widgetSlotsCenterRight.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_STRECH, false);
    if (!isVisible) {
      leftPane.visible = false;
      this._widgetSlotsCenterRight.x = this._rightPaneCollapsedX;
      this._window.limits.minWidth = this._window.width - paneShift + this._rightPaneCollapsedX;
      this._window.limits.maxWidth = this._window.width - paneShift + this._rightPaneCollapsedX;
      this._window.width = this._window.width - paneShift + this._rightPaneCollapsedX;
    } else {
      leftPane.visible = true;
      this._widgetSlotsCenterRight.x = this._rightPaneExpandedX;
      let newWidth = this._window.width + paneShift - this._rightPaneCollapsedX;
      this._window.limits.minWidth =
        newWidth > NavigatorView.MAX_WINDOW_WIDTH ? NavigatorView.MAX_WINDOW_WIDTH : newWidth;
      this._window.limits.maxWidth =
        newWidth > NavigatorView.MAX_WINDOW_WIDTH ? NavigatorView.MAX_WINDOW_WIDTH : newWidth;
      this._window.width = newWidth > NavigatorView.MAX_WINDOW_WIDTH ? NavigatorView.MAX_WINDOW_WIDTH : newWidth;
    }
    this._widgetSlotsCenterRight.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_FIXED, false);
    this._widgetSlotsCenterRight.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_STRECH, true);
    this.requireChild("left_hide_container").visible = isVisible;
    this.requireChild("left_show_container").visible = !isVisible;
    let tabPosition = isVisible
      ? NavigatorView.STARTING_TAB_POSITION
      : NavigatorView.STARTING_TAB_POSITION - paneShift / 2;
    this.requireChild("top_view_select_tab_context").x = tabPosition;
  }
  update(deltaMs) {
    let timer = getTimer();
    if (this.windowPreferencesChanged && timer - this._lastWindowPreferencesSaveTime > 5e3) {
      this.sendWindowPreferences();
    }
    this.keepWindowInsideScreenRegion();
    this._popupHideCountdownMs -= deltaMs;
    if (this.isRoomInfoBubbleVisible && this._roomInfoPopup && this._window && this._popupHideCountdownMs < 0) {
      this._roomInfoPopup.getGlobalRectangle(this.roomInfoGlobalRectangle);
      if (!this.roomInfoGlobalRectangle.contains(this._window.desktop.mouseX, this._window.desktop.mouseY)) {
        this._roomInfoPopup.show(false);
      }
    }
  }
  dispose() {
    this._navigator.removeUpdateReceiver(this);
  }
  get disposed() {
    return false;
  }
  onGroupDetailsArrived(event) {
    if (this._waitingForGroupDetails === event) {
      this._waitingForGroupDetails = -1;
    }
  }
  get isRoomInfoBubbleVisible() {
    return this._roomInfoPopup?.visible ?? false;
  }
  refreshRoomInfoBubbleHomeState() {
    this._roomInfoPopup?.refreshHomeState();
  }
  createSubViews() {
    if (this._blockResultsView == null) {
      this._blockResultsView = new BlockResultsView(this._navigator);
      this._blockResultsView.categoryElementFactory = this._categoryElementFactory;
      if (this._categoryElementFactory) {
        this._categoryElementFactory.blockResultsView = this._blockResultsView;
      }
    }
    if (this._searchView == null) {
      this._searchView = new NavigatorSearchView(this._navigator);
    }
    if (this._quickLinksView == null) {
      this._quickLinksView = new QuickLinksView(this._navigator);
    }
    if (this._topViewSelector == null) {
      this._topViewSelector = new NavigatorTopViewSelector(this._navigator);
    }
  }
  createMainWindow() {
    let mainWindow = this._navigator.windowManager.buildFromXML(
      xmlFactory(this.requireAssetContent("navigator_frame_2_xml")),
    );
    mainWindow.findChildByName("block_results").autoHideScrollBar = false;
    let navigatorEntryRowContainer = mainWindow.findChildByName("navigator_entry_row_container");
    let tileContainer = mainWindow.findChildByName("navigator_entry_tile_container").clone();
    let tileTemplate = this.requireListItem(tileContainer, "navigator_entry_tile").clone();
    let categoryContainer = mainWindow.findChildByName("category_container");
    let categoryContainerCollapsed = mainWindow.findChildByName("category_container_collapsed");
    let noResultsContainer = mainWindow.findChildByName("no_results_container");
    let quickLinkTemplate = mainWindow.findChildByName("quick_link");
    let tabContext = mainWindow.findChildByName("top_view_select_tab_context");
    let tabTemplate = this.requireTabItemAt(tabContext, 0).clone();
    this._roomEntryElementFactory.rowEntryTemplate = navigatorEntryRowContainer.clone();
    navigatorEntryRowContainer.destroy();
    this._roomEntryElementFactory.tileEntryTemplate = tileTemplate;
    tileContainer.destroyListItems();
    this._roomEntryElementFactory.tileContainerTemplate = tileContainer;
    mainWindow.findChildByName("category_content").destroyListItems();
    this._categoryElementFactory.categoryTemplate = categoryContainer.clone();
    mainWindow.findChildByName("block_results").removeListItemAt(0);
    categoryContainer.destroy();
    this._categoryElementFactory.collapsedCategoryTemplate = categoryContainerCollapsed.clone();
    mainWindow.findChildByName("block_results").removeListItemAt(0);
    categoryContainerCollapsed.destroy();
    this._categoryElementFactory.noResultsTemplate = noResultsContainer.clone();
    mainWindow.findChildByName("block_results").removeListItemAt(0);
    noResultsContainer.destroy();
    this._blockResultsView.itemList = mainWindow.findChildByName("block_results");
    this._searchView.container = mainWindow.findChildByName("search_tools");
    this.requireChildOf(quickLinkTemplate, "quick_link_text").caption = "";
    this._quickLinksView.template = quickLinkTemplate.clone();
    this._quickLinksView.itemList = mainWindow.findChildByName("quicklinks_list");
    mainWindow.findChildByName("quicklinks_list").removeListItems();
    quickLinkTemplate.destroy();
    this._topViewSelector.template = tabTemplate;
    this._topViewSelector.tabContext = tabContext;
    tabContext.removeTabItem(tabTemplate);
    this._topViewSelector.refresh();
    this._leftPaneMargin = this.requireChildOf(mainWindow, "left_pane").x;
    this.requireChildOf(mainWindow, "refreshButton").procedure = this.wrapProcedure(
      this.refreshSearchResults.bind(this),
    );
    this.requireChildOf(mainWindow, "header_button_close").procedure = this.wrapProcedure(
      this.headerProcedure.bind(this),
    );
    this._rightPaneCollapsedX = NavigatorView.RIGHT_PANE_COLLAPSED_X;
    this.requireChildOf(mainWindow, "temp_back").procedure = this.wrapProcedure(
      this.leftPaneShowHideProcedure.bind(this),
    );
    this._widgetSlotsCenterRight = this.requireChildOf(mainWindow, "right_pane");
    this._rightPaneExpandedX = this._widgetSlotsCenterRight.x;
    this._window = mainWindow;
    this.setLeftPaneVisibility(false);
    if (this._savedWindowX === -1 && this._savedWindowY === -1) {
      this._savedWindowX = this._window.x;
      this._savedWindowY = this._window.y;
      this._lastWindowWidth = this._window.width;
      this._savedWindowHeight = this._window.height;
    } else {
      if (this._lastLeftPaneHidden) {
        this.setLeftPaneVisibility(true);
      }
      this._window.x = this._savedWindowX;
      this._window.y = this._savedWindowY;
      this._window.height = this._savedWindowHeight;
    }
    this._lastWindowPreferencesSaveTime = getTimer();
  }
  refreshSearchResults(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK && windowModel.name === "refreshButton") {
      this._navigator.performLastSearch();
    }
  }
  headerProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK && windowModel.name === "header_button_close") {
      this.visible = false;
    }
  }
  createRoomProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._navigator.createRoom();
      this._roomInfoPopup?.show(false);
    }
  }
  promoteRoomProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._navigator.context.createLinkEvent("catalog/open/room_ad");
      this._roomInfoPopup?.show(false);
    }
  }
  randomRoomProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._navigator.context.createLinkEvent("navigator/goto/random_friending_room");
      this._roomInfoPopup?.show(false);
      this.visible = false;
    }
  }
  leftPaneShowHideProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK && this._window) {
      let leftPane = this.requireChild("left_pane");
      this.setLeftPaneVisibility(!leftPane.visible);
      this._roomInfoPopup?.show(false);
    }
  }
  keepWindowInsideScreenRegion() {
    if (this._window) {
      this._window.x = Math.max(0, this._window.x);
      this._window.y = Math.max(0, this._window.y);
      if (this._window.desktop) {
        this._window.x = Math.min(this._window.desktop.width - this._window.width, this._window.x);
        this._window.y = Math.min(this._window.desktop.height - this._window.height, this._window.y);
      }
    }
  }
  sendWindowPreferences() {
    if (this._window) {
      this._savedWindowX = this._window.x;
      this._savedWindowY = this._window.y;
      this._lastWindowWidth = this._window.width;
      this._savedWindowHeight = this._window.height;
      this._lastLeftPaneHidden = this.requireChild("left_pane").visible;
      this._lastWindowPreferencesSaveTime = getTimer();
      this._navigator.sendWindowPreferences(
        this._savedWindowX,
        this._savedWindowY,
        this._lastWindowWidth,
        this._savedWindowHeight,
        this._lastLeftPaneHidden,
        ResultsModeEnum.ROWS,
      );
      this._navigator.trackEventLog("windowsettings", "Interface", `${this._window.width} x ${this._window.height}`);
    }
  }
  get windowPreferencesChanged() {
    return this._window
      ? this._lastLeftPaneHidden !== this.requireChild("left_pane").visible ||
        this._savedWindowX !== this._window.x ||
        this._savedWindowY !== this._window.y
        ? true
        : this._savedWindowHeight !== this._window.height
      : false;
  }
  requireAssetContent(assetName) {
    let assetByName = this._navigator.assets.getAssetByName(assetName);
    if (assetByName == null) throw new Error(`Missing navigator asset: ${assetName}`);
    return assetByName.content;
  }
  requireChild(childName) {
    if (this._window == null) throw new Error("Navigator main window has not been created yet.");
    let childByName = this._window.findChildByName(childName);
    if (childByName == null) throw new Error(`Missing navigator child window: ${childName}`);
    return childByName;
  }
  requireChildOf(parent, childName) {
    let childByName = parent.findChildByName(childName);
    if (childByName == null) throw new Error(`Missing navigator child window: ${childName}`);
    return childByName;
  }
  requireListItem(itemList, itemName) {
    let listItemByName = itemList.getListItemByName(itemName);
    if (listItemByName == null) throw new Error(`Missing navigator list item: ${itemName}`);
    return listItemByName;
  }
  requireTabItemAt(tabContext, index) {
    let tabItem = tabContext.getTabItemAt(index);
    if (tabItem == null) throw new Error(`Missing navigator tab item at index ${index}`);
    return tabItem;
  }
  wrapProcedure(procedure) {
    return procedure;
  }
};
