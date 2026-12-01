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
  constructor(e, t = 0, r = null) {
    super(e, t, r);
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
  set newResultsRendered(e) {
    this._newResultsRendered = e;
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
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communication = e;
      }),
      new ComponentDependency(new IIDHabboRoomSessionManager(), (e) => {
        this._roomSessionManager = e;
      }),
      new ComponentDependency(
        new IIDHabboToolbar(),
        (e) => {
          this._toolbar = e;
        },
        false,
        [{ type: HabboToolbarEvent.TOOLBAR_CLICK, callback: this.onHabboToolbarEvent.bind(this) }],
      ),
      new ComponentDependency(
        new IIDHabboCatalog(),
        (e) => {
          this._catalog = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDSessionDataManager(),
        (e) => {
          this._sessionData = e;
        },
        true,
        [{ type: PerksUpdatedEvent.PERKS_UPDATED, callback: this.onPerksUpdated.bind(this) }],
      ),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localization = e;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
      }),
      new ComponentDependency(new IIDHabboTracking(), (e) => {
        this._tracking = e;
      }),
      new ComponentDependency(new IIDAvatarRenderManager(), (e) => {
        this._avatarManager = e;
      }),
      new ComponentDependency(
        new IIDHabboHelp(),
        (e) => {
          this._habboHelp = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboNavigator(),
        (e) => {
          this._oldNavigator = e;
          if (this._legacyNavigator) {
            this._legacyNavigator.oldNavigator = e;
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
  initialize(e) {
    this.contextContainer.initialize(e);
  }
  onSearchResult(e) {
    this._lastSearchTime = null;
    this._newResultsRendered = false;
    this._currentResults = e;
    this.extractRoomNamesFromResults(e.resultSet);
    if (!this._noPushToHistoryDueToNavigation) {
      this.searchContextHistoryManager.addSearchContextAtCurrentOffset(
        new SearchContext(e.searchCodeOriginal, e.filteringData),
      );
    }
    this._navigatorCache?.put(`${e.searchCodeOriginal}/${e.filteringData}`, e);
    this._noPushToHistoryDueToNavigation = false;
    if (this._navigatorView?.visible) {
      this._navigatorView.onSearchResults(e, this._pendingFilterText);
    }
  }
  onLiftedRooms(e) {
    this.liftDataContainer.setLiftedRooms(e.liftedRooms);
    this._navigatorView?.refreshLiftedRooms();
  }
  onPreferences(e) {
    this._navigatorView?.setInitialWindowDimensions(
      e.windowX,
      e.windowY,
      e.windowHeight,
      e.leftPaneHidden,
      e.resultsMode,
    );
  }
  onSavedSearches(e) {
    this.contextContainer.savedSearches = e.savedSearches.concat([]);
    this._navigatorView?.onSavedSearches(this.contextContainer.savedSearches);
  }
  onGroupDetails(e) {
    if (this._groupDetails.hasKey(e.groupId)) {
      this._groupDetails.remove(e.groupId);
    }
    this._groupDetails.add(e.groupId, e);
    this._navigatorView?.onGroupDetailsArrived(e.groupId);
  }
  onCollapsedCategories(e) {
    this._collapsedCategories = e.concat();
  }
  getCachedGroupDetails(e) {
    return this._groupDetails.getValue(e) ?? null;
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
  performSearch(e, t = "", r = "") {
    this._lastSearchTime = getTimer() >>> 0;
    this._navigatorView.isBusy = true;
    this._pendingFilterText = r;
    let a = this._navigatorCache?.getEntry(`${e}/${t}`) ?? null;
    if (a) {
      this.onSearchResult(a);
    } else {
      this._lastSearchCode = e;
      this._lastSearchFilter = t;
      this.communication.connection.send(new NewNavigatorSearchComposer(e, t));
      this.trackEventLog("search", "Search", HabboNewNavigator.getEventLogExtraStringFromSearch(e, t));
    }
    this.open();
  }
  performSearchByContext(e) {
    this.performSearch(e.searchCode, e.filtering);
  }
  addSavedSearch(e, t) {
    if (this._currentResults != null) {
      this.communication.connection.send(new NavigatorAddSavedSearchComposer(e, t));
    }
    this.trackEventLog("savedsearch.add", "SavedSearch", HabboNewNavigator.getEventLogExtraStringFromSearch(e, t));
    this._navigatorView?.setLeftPaneVisibility(true);
  }
  deleteSavedSearch(e) {
    this.communication.connection.send(new NavigatorDeleteSavedSearchComposer(e));
    this.trackEventLog("savedsearch.delete", "SavedSearch");
  }
  static getEventLogExtraStringFromSearch(e, t) {
    return e + (t === "" ? "" : `:${t}`);
  }
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 2))
      switch (t[1]) {
        case "raidprotection":
          this.getLegacyNavigator().raidProtectionSettingsController?.openFromLink(t.length === 3 ? t[2] : null);
          break;
        case "goto":
          if (t.length > 2)
            switch (t[2]) {
              case "home":
                this.getLegacyNavigator().goToHomeRoom();
                break;
              default: {
                let r = Number(t[2]);
                if (r > 0) {
                  this.getLegacyNavigator().goToPrivateRoom(r);
                } else {
                  this.communication.connection.send(new ForwardToSomeRoomMessageComposer(t[2]));
                }
              }
            }
          break;
        case "search":
        case "tag":
          if (t.length > 2) {
            this.performSearch("hotel_view", t[2]);
          }
          break;
        case "tab":
          if (t.length > 2) {
            this.performSearch(this.getSearchCodeForTabLink(t[2]));
          }
          break;
        case "report":
          if (t.length > 3) {
            this.getLegacyNavigator().reportRoomFromWeb(t[2], Base64Decoder.decode(t[3]));
          }
          break;
        case "ask_forward":
          if (t.length > 2) {
            this._askForwardFlatId = Number(t[2]);
            this.communication.connection.send(new GetGuestRoomMessageComposer(this._askForwardFlatId, false, false));
          }
          break;
        default:
      }
  }
  getSearchCodeForTabLink(e) {
    switch (e) {
      case "me":
        return ViewMode.MYWORLD_VIEW_CODE;
      default:
        return e;
    }
  }
  onRoomInfo(e) {
    if (this._askForwardFlatId !== -1 && e.flatId === this._askForwardFlatId) {
      this._askForwardFlatId = -1;
      let t = this.localization.getLocalizationWithParams(
        "navigator.forward_confirmation.desc",
        "",
        "room_name",
        e.roomName,
      );
      this.windowManager.confirm("${navigator.forward_confirmation.title}", t, 0, (r, a) => {
        r.dispose();
        if (a.type === WindowEvent.WINDOW_EVENT_OK) {
          this.getLegacyNavigator().goToPrivateRoom(e.flatId);
        }
      });
    }
  }
  showOwnRooms() {}
  showToolbarHover(e) {}
  hideToolbarHover(e) {}
  goToRoom(e, t = "mainview") {
    this.communication.connection.send(new GetGuestRoomMessageComposer(e, false, true));
    if (this._navigatorView) {
      this._navigatorView.visible = false;
    }
    let r = this._roomNamesByFlatId.getValue(e);
    this.trackEventLog("go", t, r ?? "", e);
  }
  getExtendedProfile(e) {
    this.communication.connection.send(new GetExtendedProfileMessageComposer(e));
  }
  performTagSearch(e) {
    this.performSearch("hotel_view", `tag:${e}`);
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
  sendWindowPreferences(e, t, r, a, s, o) {
    this.communication.connection.send(new SetNewNavigatorWindowPreferencesMessageComposer(e, t, r, a, s, o));
  }
  getGuildInfo(e, t = true) {
    this.communication.connection.send(new GetHabboGroupDetailsMessageComposer(e, t));
  }
  sendAddCollapsedCategory(e) {
    this.communication.connection.send(new NavigatorAddCollapsedCategoryMessageComposer(e));
  }
  sendRemoveCollapsedCategory(e) {
    this.communication.connection.send(new NavigatorRemoveCollapsedCategoryMessageComposer(e));
  }
  goToHomeRoom() {
    this.goToRoom(this.getLegacyNavigator().data.homeRoomId, "external");
  }
  trackEventLog(e, t, r = "", a = 0) {
    this._tracking?.trackEventLog("NewNavigator", t, e, r, a);
  }
  toggleSearchCodeViewMode(e, t) {
    this.communication.connection.send(new NavigatorSetSearchCodeViewModeMessageComposer(e, t));
    this.trackEventLog("browse.toggleviewmode", "ViewMode", "", t);
  }
  performTextSearch(e) {}
  performGuildBaseSearch() {}
  performCompetitionRoomsSearch(e, t) {}
  onHabboToolbarEvent(e) {
    if (e.type === HabboToolbarEvent.TOOLBAR_CLICK && e.iconId === HabboToolbarIconEnum.NAVIGATOR) {
      this.toggle();
    }
  }
  extractRoomNamesFromResults(e) {
    this._roomNamesByFlatId = new HabboMap();
    for (let t of e.blocks) for (let r of t.guestRooms) this._roomNamesByFlatId.add(r.flatId, r.roomName);
  }
  onPerksUpdated(e) {
    let t = this.sessionData.isPerkAllowed(PerkEnum.NAVIGATOR_PHASE_TWO_2014);
    if (this._initialized) {
      if (t) {
        this._incomingMessages?.addMessageListeners();
      }
    } else {
      this.initComponent();
    }
    if (!t) {
      this.context.removeLinkEventTracker(this);
      this._incomingMessages?.removeLegacyMessageListeners();
      this.close();
    }
  }
  requireComponent(e, t) {
    if (e == null) throw new Error(`HabboNewNavigator ${t} is not available.`);
    return e;
  }
  getLegacyNavigator() {
    this._legacyNavigator ??= new LegacyNavigator(this, this._oldNavigator);
    return this._legacyNavigator;
  }
};
