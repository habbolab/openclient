var HabboNewNavigator = class HabboNewNavigator extends Component {
  static {
    __name(this, "HabboNewNavigator");
  }
  static SEARCH_RETRY_TIMEOUT_MS = 5e3;
  _currentResults = null;
  _groupDetails = new HabboMap();
  _roomNamesByFlatId = new HabboMap();
  _collapsedCategories = [];
  _lastSearchCode = ViewMode.OFFICIAL_VIEW_CODE;
  _lastSearchFilter = "";
  _lastSearchTime = null;
  _pendingFilterText = "";
  _askForwardFlatId = -1;
  _newResultsRendered = false;
  _noPushToHistoryDueToNavigation = false;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._legacyNavigator = new LegacyNavigator(this, this._oldNavigator);
  }
  get windowManager() {
    return this.requireComponent(this._windowManager, "windowManager");
  }
  get communication() {
    return this.requireComponent(this._communication, "communication");
  }
  get sessionData() {
    return this.requireComponent(this._sessionData, "sessionData");
  }
  get roomSessionManager() {
    return this.requireComponent(this._roomSessionManager, "roomSessionManager");
  }
  get localization() {
    return this.requireComponent(this._localization, "localization");
  }
  get legacyNavigator() {
    return this.getLegacyNavigator();
  }
  get linkPattern() {
    return "navigator/";
  }
  get newResultsRendered() {
    return this._newResultsRendered;
  }
  set newResultsRendered(newResultsRendered) {
    this._newResultsRendered = newResultsRendered;
  }
  get collapsedCategories() {
    return this._collapsedCategories;
  }
  get isReady() {
    return this._contextContainer != null && this._contextContainer.isReady();
  }
  get contextContainer() {
    return this.requireComponent(this._contextContainer, "contextContainer");
  }
  get searchContextHistoryManager() {
    return this.requireComponent(this._searchContextHistoryManager, "searchContextHistoryManager");
  }
  get liftDataContainer() {
    return this.requireComponent(this._liftDataContainer, "liftDataContainer");
  }
  get currentResults() {
    return this._currentResults;
  }
  get data() {
    return this.getLegacyNavigator().data;
  }
  get habboHelp() {
    return this.requireComponent(this._habboHelp, "habboHelp");
  }
  get view() {
    return this.requireComponent(this._navigatorView, "navigatorView");
  }
  get imageLibraryBaseUrl() {
    return this.context.configuration?.getProperty("image.library.url") ?? "";
  }
  get mainWindow() {
    return this._navigatorView?.mainWindow ?? null;
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (communication) => {
        this._communication = communication;
      }),
      new ComponentDependency(new IIDHabboRoomSessionManager(), (roomSessionManager) => {
        this._roomSessionManager = roomSessionManager;
      }),
      new ComponentDependency(
        new IIDHabboToolbar(),
        (toolbar) => {
          this._toolbar = toolbar;
        },
        false,
        [{ type: HabboToolbarEvent.TOOLBAR_CLICK, callback: this.onHabboToolbarEvent.bind(this) }],
      ),
      new ComponentDependency(
        new IIDHabboCatalog(),
        (catalog) => {
          this._catalog = catalog;
        },
        false,
      ),
      new ComponentDependency(
        new IIDSessionDataManager(),
        (sessionData) => {
          this._sessionData = sessionData;
        },
        true,
        [{ type: PerksUpdatedEvent.PERKS_UPDATED, callback: this.onPerksUpdated.bind(this) }],
      ),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localization) => {
        this._localization = localization;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboTracking(), (tracking) => {
        this._tracking = tracking;
      }),
      new ComponentDependency(new IIDAvatarRenderManager(), (avatarManager) => {
        this._avatarManager = avatarManager;
      }),
      new ComponentDependency(
        new IIDHabboHelp(),
        (habboHelp) => {
          this._habboHelp = habboHelp;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboNavigator(),
        (oldNavigator) => {
          this._oldNavigator = oldNavigator;
          if (this._legacyNavigator) {
            this._legacyNavigator.oldNavigator = oldNavigator;
          }
        },
        true,
      ),
    ]);
  }
  initComponent() {
    this._incomingMessages = new NewIncomingMessages(this);
    this.context.addLinkEventTracker(this);
    this._navigatorView = new NavigatorView(this);
    this._contextContainer = new ContextContainer(this);
    this._searchContextHistoryManager = new SearchContextHistoryManager(this);
    this._liftDataContainer = new LiftDataContainer(this);
    this._navigatorCache = new NavigatorCache();
    this.communication.connection.send(new NewNavigatorInitComposer());
    this._initialized = true;
  }
  dispose() {
    if (!this.disposed) {
      this.context.removeLinkEventTracker(this);
      if (this._incomingMessages) {
        this._incomingMessages.removeLegacyMessageListeners();
        this._incomingMessages = null;
      }
      if (this._legacyNavigator) {
        this._legacyNavigator.dispose();
        this._legacyNavigator = null;
      }
      super.dispose();
    }
  }
  initialize(navigatorMetaDataParser) {
    this.contextContainer.initialize(navigatorMetaDataParser);
  }
  onSearchResult(currentResults) {
    this._lastSearchTime = null;
    this._newResultsRendered = false;
    this._currentResults = currentResults;
    this.extractRoomNamesFromResults(currentResults.resultSet);
    if (!this._noPushToHistoryDueToNavigation) {
      this.searchContextHistoryManager.addSearchContextAtCurrentOffset(
        new SearchContext(currentResults.searchCodeOriginal, currentResults.filteringData),
      );
    }
    this._navigatorCache?.put(`${currentResults.searchCodeOriginal}/${currentResults.filteringData}`, currentResults);
    this._noPushToHistoryDueToNavigation = false;
    if (this._navigatorView?.visible) {
      this._navigatorView.onSearchResults(currentResults, this._pendingFilterText);
    }
  }
  onLiftedRooms(navigatorLiftedRoomsParser) {
    this.liftDataContainer.setLiftedRooms(navigatorLiftedRoomsParser.liftedRooms);
    this._navigatorView?.refreshLiftedRooms();
  }
  onPreferences(newNavigatorPreferencesParser) {
    this._navigatorView?.setInitialWindowDimensions(
      newNavigatorPreferencesParser.windowX,
      newNavigatorPreferencesParser.windowY,
      newNavigatorPreferencesParser.windowHeight,
      newNavigatorPreferencesParser.leftPaneHidden,
      newNavigatorPreferencesParser.resultsMode,
    );
  }
  onSavedSearches(navigatorSavedSearchesParser) {
    this.contextContainer.savedSearches = navigatorSavedSearchesParser.savedSearches.concat([]);
    this._navigatorView?.onSavedSearches(this.contextContainer.savedSearches);
  }
  onGroupDetails(groupDetailsData) {
    if (this._groupDetails.hasKey(groupDetailsData.groupId)) {
      this._groupDetails.remove(groupDetailsData.groupId);
    }
    this._groupDetails.add(groupDetailsData.groupId, groupDetailsData);
    this._navigatorView?.onGroupDetailsArrived(groupDetailsData.groupId);
  }
  onCollapsedCategories(event) {
    this._collapsedCategories = event.concat();
  }
  getCachedGroupDetails(groupId) {
    return this._groupDetails.getValue(groupId) ?? null;
  }
  goBack() {
    if (this.searchContextHistoryManager.hasPrevious) {
      this._noPushToHistoryDueToNavigation = true;
      this.performSearchByContext(this.searchContextHistoryManager.getPreviousSearchContextAndGoBack());
    }
    this.trackEventLog("browse.back", "Results");
  }
  performLastSearch() {
    if (this._lastSearchCode != null && this._lastSearchFilter != null) {
      this._navigatorCache?.removeEntry(`${this._lastSearchCode}/${this._lastSearchFilter}`);
      this.performSearch(this._lastSearchCode, this._lastSearchFilter);
    }
  }
  performSearch(lastSearchCode, lastSearchFilter = "", pendingFilterText = "") {
    this._lastSearchTime = getTimer() >>> 0;
    this._navigatorView.isBusy = true;
    this._pendingFilterText = pendingFilterText;
    let entry = this._navigatorCache?.getEntry(`${lastSearchCode}/${lastSearchFilter}`) ?? null;
    if (entry) {
      this.onSearchResult(entry);
    } else {
      this._lastSearchCode = lastSearchCode;
      this._lastSearchFilter = lastSearchFilter;
      this.communication.connection.send(new NewNavigatorSearchComposer(lastSearchCode, lastSearchFilter));
      this.trackEventLog(
        "search",
        "Search",
        HabboNewNavigator.getEventLogExtraStringFromSearch(lastSearchCode, lastSearchFilter),
      );
    }
    this.open();
  }
  performSearchByContext(searchContext) {
    this.performSearch(searchContext.searchCode, searchContext.filtering);
  }
  addSavedSearch(searchCode, filter) {
    if (this._currentResults != null) {
      this.communication.connection.send(new NavigatorAddSavedSearchComposer(searchCode, filter));
    }
    this.trackEventLog(
      "savedsearch.add",
      "SavedSearch",
      HabboNewNavigator.getEventLogExtraStringFromSearch(searchCode, filter),
    );
    this._navigatorView?.setLeftPaneVisibility(true);
  }
  deleteSavedSearch(searchId) {
    this.communication.connection.send(new NavigatorDeleteSavedSearchComposer(searchId));
    this.trackEventLog("savedsearch.delete", "SavedSearch");
  }
  static getEventLogExtraStringFromSearch(searchCode, filter) {
    return searchCode + (filter === "" ? "" : `:${filter}`);
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (!(parts.length < 2))
      switch (parts[1]) {
        case "raidprotection":
          this.getLegacyNavigator().raidProtectionSettingsController?.openFromLink(
            parts.length === 3 ? parts[2] : null,
          );
          break;
        case "goto":
          if (parts.length > 2)
            switch (parts[2]) {
              case "home":
                this.getLegacyNavigator().goToHomeRoom();
                break;
              default: {
                let flatId = Number(parts[2]);
                if (flatId > 0) {
                  this.getLegacyNavigator().goToPrivateRoom(flatId);
                } else {
                  this.communication.connection.send(new ForwardToSomeRoomMessageComposer(parts[2]));
                }
              }
            }
          break;
        case "search":
        case "tag":
          if (parts.length > 2) {
            this.performSearch("hotel_view", parts[2]);
          }
          break;
        case "tab":
          if (parts.length > 2) {
            this.performSearch(this.getSearchCodeForTabLink(parts[2]));
          }
          break;
        case "report":
          if (parts.length > 3) {
            this.getLegacyNavigator().reportRoomFromWeb(parts[2], Base64Decoder.decode(parts[3]));
          }
          break;
        case "ask_forward":
          if (parts.length > 2) {
            this._askForwardFlatId = Number(parts[2]);
            this.communication.connection.send(new GetGuestRoomMessageComposer(this._askForwardFlatId, false, false));
          }
          break;
        default:
      }
  }
  getSearchCodeForTabLink(tab) {
    switch (tab) {
      case "me":
        return ViewMode.MYWORLD_VIEW_CODE;
      default:
        return tab;
    }
  }
  onRoomInfo(guestRoomData) {
    if (this._askForwardFlatId !== -1 && guestRoomData.flatId === this._askForwardFlatId) {
      this._askForwardFlatId = -1;
      let localizationWithParams = this.localization.getLocalizationWithParams(
        "navigator.forward_confirmation.desc",
        "",
        "room_name",
        guestRoomData.roomName,
      );
      this.windowManager.confirm(
        "${navigator.forward_confirmation.title}",
        localizationWithParams,
        0,
        (dialog, windowEvent) => {
          dialog.dispose();
          if (windowEvent.type === WindowEvent.WINDOW_EVENT_OK) {
            this.getLegacyNavigator().goToPrivateRoom(guestRoomData.flatId);
          }
        },
      );
    }
  }
  showOwnRooms() {}
  showToolbarHover(position) {}
  hideToolbarHover(delayed) {}
  goToRoom(flatId, source = "mainview") {
    this.communication.connection.send(new GetGuestRoomMessageComposer(flatId, false, true));
    if (this._navigatorView) {
      this._navigatorView.visible = false;
    }
    let value = this._roomNamesByFlatId.getValue(flatId);
    this.trackEventLog("go", source, value ?? "", flatId);
  }
  getExtendedProfile(userId) {
    this.communication.connection.send(new GetExtendedProfileMessageComposer(userId));
  }
  performTagSearch(tag) {
    this.performSearch("hotel_view", `tag:${tag}`);
  }
  createRoom() {
    this.getLegacyNavigator().roomCreateViewCtrl.show();
  }
  open() {
    if (this._navigatorView != null) {
      if (!this._navigatorView.visible) {
        this._navigatorView.visible = true;
      }
    }
  }
  close() {
    if (this._navigatorView?.visible) {
      this._navigatorView.visible = false;
    }
  }
  toggle() {
    if (this._navigatorView != null) {
      this._navigatorView.visible = !this._navigatorView.visible;
      if (
        this._navigatorView.visible &&
        (this._lastSearchTime === null ||
          (getTimer() - this._lastSearchTime) >>> 0 >= HabboNewNavigator.SEARCH_RETRY_TIMEOUT_MS)
      ) {
        this.performLastSearch();
      }
    }
  }
  refresh() {
    if (this._currentResults) {
      this._navigatorView?.onSearchResults(this._currentResults);
    }
  }
  sendWindowPreferences(x, y, width, height, leftPaneHidden, resultsMode) {
    this.communication.connection.send(
      new SetNewNavigatorWindowPreferencesMessageComposer(x, y, width, height, leftPaneHidden, resultsMode),
    );
  }
  getGuildInfo(groupId, openWindow = true) {
    this.communication.connection.send(new GetHabboGroupDetailsMessageComposer(groupId, openWindow));
  }
  sendAddCollapsedCategory(categoryName) {
    this.communication.connection.send(new NavigatorAddCollapsedCategoryMessageComposer(categoryName));
  }
  sendRemoveCollapsedCategory(categoryName) {
    this.communication.connection.send(new NavigatorRemoveCollapsedCategoryMessageComposer(categoryName));
  }
  goToHomeRoom() {
    this.goToRoom(this.getLegacyNavigator().data.homeRoomId, "external");
  }
  trackEventLog(action, type, extraString = "", extraInt = 0) {
    this._tracking?.trackEventLog("NewNavigator", type, action, extraString, extraInt);
  }
  toggleSearchCodeViewMode(searchCode, viewMode) {
    this.communication.connection.send(new NavigatorSetSearchCodeViewModeMessageComposer(searchCode, viewMode));
    this.trackEventLog("browse.toggleviewmode", "ViewMode", "", viewMode);
  }
  performTextSearch(text) {}
  performGuildBaseSearch() {}
  performCompetitionRoomsSearch(goalId, pageIndex) {}
  onHabboToolbarEvent(toolbarEvent) {
    if (
      toolbarEvent.type === HabboToolbarEvent.TOOLBAR_CLICK &&
      toolbarEvent.iconId === HabboToolbarIconEnum.NAVIGATOR
    ) {
      this.toggle();
    }
  }
  extractRoomNamesFromResults(searchResultSet) {
    this._roomNamesByFlatId = new HabboMap();
    for (let block of searchResultSet.blocks)
      for (let guestRoom of block.guestRooms) this._roomNamesByFlatId.add(guestRoom.flatId, guestRoom.roomName);
  }
  onPerksUpdated(perksUpdatedEvent) {
    let phaseTwoAllowed = this.sessionData.isPerkAllowed(PerkEnum.NAVIGATOR_PHASE_TWO_2014);
    if (this._initialized) {
      if (phaseTwoAllowed) {
        this._incomingMessages?.addMessageListeners();
      }
    } else {
      this.initComponent();
    }
    if (!phaseTwoAllowed) {
      this.context.removeLinkEventTracker(this);
      this._incomingMessages?.removeLegacyMessageListeners();
      this.close();
    }
  }
  requireComponent(component, name) {
    if (component == null) throw new Error(`HabboNewNavigator ${name} is not available.`);
    return component;
  }
  getLegacyNavigator() {
    this._legacyNavigator ??= new LegacyNavigator(this, this._oldNavigator);
    return this._legacyNavigator;
  }
};
