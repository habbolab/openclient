var HabboNavigator = class extends Component {
  static {
    __name(this, "HabboNavigator");
  }
  _toolbarHoverCtrl = null;
  _webRoomReport = true;
  _webRoomReportedName = null;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (communication) => {
        this._communication = communication;
      }),
      new ComponentDependency(new IIDHabboConfigurationManager(), (configuration) => {
        this._configuration = configuration;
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
        [
          {
            type: HabboToolbarEvent.TOOLBAR_CLICK,
            callback: __name((event) => this.onHabboToolbarEvent(event), "callback"),
          },
        ],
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
        [
          {
            type: PerksUpdatedEvent.PERKS_UPDATED,
            callback: __name((event) => this.onPerksUpdated(event), "callback"),
          },
        ],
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
    ]);
  }
  initComponent() {
    this._data ??= new NavigatorData(this);
    this._mainViewCtrl ??= new MainViewCtrl(this);
    this._roomInfoViewCtrl ??= new RoomInfoViewCtrl(this);
    this._roomCreateViewCtrl ??= new RoomCreateViewCtrl(this);
    this._passwordInput ??= new GuestRoomPasswordInput(this);
    this._doorbell ??= new GuestRoomDoorbell(this);
    this._tabs ??= new Tabs(this);
    this._officialRoomEntryManager ??= new OfficialRoomEntryManager(this);
    this._roomEventViewCtrl ??= new RoomEventViewCtrl(this);
    this._roomEventInfoCtrl ??= new RoomEventInfoCtrl(this);
    this._roomFilterCtrl ??= new RoomFilterCtrl(this);
    this._enforceCategoryCtrl ??= new EnforceCategoryCtrl(this);
    this._incomingMessages = new NavigatorIncomingMessages(this);
    let events = this._roomSessionManager?.events;
    this.onRoomSessionCreatedEvent ??= (event) => this.handleRoomSessionCreatedEvent(event);
    events?.addEventListener?.(RoomSessionEvent.CREATED, this.onRoomSessionCreatedEvent);
    this._raidProtectionSettingsController = new RaidProtectionSettingsController(this, this._configuration);
    if (!this._sessionData?.isPerkAllowed("NAVIGATOR_PHASE_TWO_2014")) {
      this.context.addLinkEventTracker(this);
    }
    let defaultTab = this.getProperty("navigator.default_tab");
    if (this.getInteger("new.identity", 0) > 0) {
      defaultTab = this.getProperty("new.identity.navigator.default_tab");
    }
    this._tabs.setSelectedTab(Tabs.tabIdFromName(defaultTab, Tabs.TAB_ROOMS));
    this._roomSettingsCtrl = new RoomSettingsCtrl(this);
    if (ExternalInterface.available) {
      globalThis[HabboWebTools.GOTO_ROOM_FROM_WEB_CALLBACK] = (...args) => this.enterRoomWebRequest(...args);
    }
  }
  dispose() {
    if (this.disposed) return;
    this._mainViewCtrl?.dispose();
    this._roomSessionManager?.events?.removeEventListener?.(RoomSessionEvent.CREATED, this.onRoomSessionCreatedEvent);
    this.context.removeLinkEventTracker(this);
    this._roomInfoViewCtrl?.dispose();
    this._raidProtectionSettingsController?.dispose();
    this._raidProtectionSettingsController = null;
    this._roomFilterCtrl?.dispose();
    this._roomCreateViewCtrl?.dispose();
    this._officialRoomEntryManager?.dispose();
    this._roomEventViewCtrl?.dispose();
    this._roomSettingsCtrl?.dispose();
    this._toolbarHoverCtrl?.dispose();
    this._passwordInput?.dispose();
    this._doorbell?.dispose();
    this._incomingMessages = null;
    this._roomEventInfoCtrl?.dispose();
    this._roomEventInfoCtrl = null;
    this._enforceCategoryCtrl = null;
    this._communication = null;
    this._roomSessionManager = null;
    this._windowManager = null;
    this._localization = null;
    this._sessionData = null;
    this._tracking = null;
    this._catalog = null;
    this._habboHelp = null;
    this._avatarManager = null;
    this._toolbar = null;
    super.dispose();
  }
  get data() {
    return this._data;
  }
  get mainViewCtrl() {
    return this._mainViewCtrl;
  }
  get tabs() {
    return this._tabs;
  }
  get windowManager() {
    return this._windowManager;
  }
  get roomInfoViewCtrl() {
    return this._roomInfoViewCtrl;
  }
  get roomCreateViewCtrl() {
    return this._roomCreateViewCtrl;
  }
  get communication() {
    return this._communication;
  }
  get roomSettingsCtrl() {
    return this._roomSettingsCtrl;
  }
  get sessionData() {
    return this._sessionData;
  }
  get passwordInput() {
    return this._passwordInput;
  }
  get doorbell() {
    return this._doorbell;
  }
  get roomEventViewCtrl() {
    return this._roomEventViewCtrl;
  }
  get officialRoomEntryManager() {
    return this._officialRoomEntryManager;
  }
  get toolbar() {
    return this._toolbar;
  }
  get habboHelp() {
    return this._habboHelp;
  }
  get roomEventInfoCtrl() {
    return this._roomEventInfoCtrl;
  }
  get roomFilterCtrl() {
    return this._roomFilterCtrl;
  }
  get roomSessionManager() {
    return this._roomSessionManager;
  }
  get enforceCategoryCtrl() {
    return this._enforceCategoryCtrl;
  }
  get raidProtectionSettingsController() {
    return this._raidProtectionSettingsController;
  }
  get localization() {
    return this._localization;
  }
  get tracking() {
    return this._tracking;
  }
  get homeRoomId() {
    return this._data?.homeRoomId ?? 0;
  }
  get enteredGuestRoomData() {
    return this._data?.enteredGuestRoom ?? null;
  }
  get visibleEventCategories() {
    return this._data?.visibleEventCategories ?? [];
  }
  get webRoomReport() {
    return this._webRoomReport;
  }
  get webRoomReportedName() {
    return this._webRoomReportedName;
  }
  get linkPattern() {
    return "navigator/";
  }
  enterRoomWebRequest = __name((globalRoomId, webRoomReport = false, webRoomReportedName = null) => {
    this._webRoomReport = webRoomReport;
    this._webRoomReportedName = webRoomReportedName;
    this.send(new ConvertGlobalRoomIdMessageComposer(globalRoomId));
  }, "enterRoomWebRequest");
  startRoomCreation() {
    this._roomCreateViewCtrl?.show();
  }
  goToPrivateRoom(flatId) {
    this.send(new GetGuestRoomMessageComposer(flatId, false, true));
  }
  removeRoomRights(flatId) {
    this.send(new RemoveOwnRoomRightsRoomMessageComposer(flatId));
  }
  hasRoomRightsButIsNotOwner(roomId) {
    let session = this._roomSessionManager?.getSession(roomId) ?? null;
    return session?.roomControllerLevel === RoomControllerLevelEnum.ROOM_CONTROLLER && !session.isRoomOwner;
  }
  goToRoomNetwork(roomId, useHomeRoom) {
    this._roomInfoViewCtrl?.close();
    let homeRoomId = useHomeRoom && (this._data?.homeRoomId ?? 0) > 0 ? this._data.homeRoomId : 0;
    this._roomSessionManager?.gotoRoomNetwork(roomId, homeRoomId);
  }
  goToRoom(flatId, closeMainView, password = "", resultIndex = -1, skipOpc = false) {
    if (closeMainView) {
      this._mainViewCtrl?.close();
    }
    this._roomSessionManager?.gotoRoom(flatId, password, "", skipOpc);
    let selected = this._tabs?.getSelected() ?? null;
    if (selected == null) return;
    let position = resultIndex > -1 ? resultIndex + 1 : 0;
    switch (selected.id) {
      case Tabs.TAB_OFFICIAL:
        this.trackNavigationDataPoint(
          selected.tabPageDecorator.filterCategory ?? "",
          "go.official",
          String(flatId),
          position,
        );
        break;
      case Tabs.TAB_ME:
        this.trackNavigationDataPoint(
          selected.tabPageDecorator.filterCategory ?? "",
          "go.me",
          String(flatId),
          position,
        );
        break;
      case Tabs.TAB_ROOMS:
        this.trackNavigationDataPoint(
          selected.tabPageDecorator.filterCategory ?? "",
          "go.rooms",
          String(flatId),
          position,
        );
        break;
      case Tabs.TAB_EVENTS:
        this.trackNavigationDataPoint("Events", "go.events", String(flatId), position);
        break;
      case Tabs.TAB_SEARCH:
        this.trackNavigationDataPoint("Search", "go.search", String(flatId), position);
        break;
    }
  }
  goToHomeRoom() {
    return (this._data?.homeRoomId ?? 0) < 1 ? false : (this.goToRoom(this._data?.homeRoomId ?? 0, true), true);
  }
  send(messageComposer, unused = false) {
    this._communication?.connection.send(messageComposer);
  }
  getXmlWindow(name, layer = 1) {
    let content = this.assets.getAssetByName(`${name}_xml`)?.content ?? null;
    return content == null
      ? (ErrorReportStorage.addDebugData("HabboNavigator", `Missing xml asset ${name}_xml`), null)
      : (this._windowManager?.buildFromXML(content, layer) ?? null);
  }
  getText(key) {
    let localization = this._localization?.getLocalization(key) ?? "";
    return localization !== "" ? localization : key;
  }
  registerParameter(key, parameter, value, separator = "%") {
    return this._localization?.registerParameter(key, parameter, value, separator) ?? null;
  }
  getButton(name, imageName, callback, x = 0, y = 0, id = 0) {
    let buttonImage = this.getButtonImage(imageName);
    if (buttonImage == null) return null;
    let window = this._windowManager?.createWindow(
      name,
      "",
      HabboWindowType.BITMAP_WRAPPER,
      HabboWindowStyle.NULL,
      HabboWindowParam.INPUT_EVENT_PROCESSOR | HabboWindowParam.USE_PARENT_GRAPHIC_CONTEXT,
      new FlashRectangle(x, y, buttonImage.width, buttonImage.height),
      callback,
      id,
    );
    if (window != null) {
      window.bitmap = buttonImage;
      window.disposesBitmap = false;
    }
    return window;
  }
  refreshButton(parent, name, visible, callback, id, imageName = null) {
    let button = parent.findChildByName(name);
    if (button != null) {
      if (!visible) {
        button.visible = false;
        return;
      }
      button.id = id;
      button.procedure = callback;
      if (button.bitmap == null) {
        button.bitmap = this.getButtonImage(imageName ?? name);
        button.disposesBitmap = false;
        button.width = button.bitmap?.width ?? button.width;
        button.height = button.bitmap?.height ?? button.height;
      }
      button.visible = true;
    }
  }
  getButtonImage(name, suffix = "_png") {
    return this.assets.getAssetByName(`${name}${suffix}`)?.content ?? null;
  }
  openCatalogClubPage(unused) {
    this._catalog?.openClubCenter();
  }
  openCatalogRoomAdsPage() {
    this._catalog?.openCatalogPage("room_ad");
  }
  openCatalogRoomAdsExtendPage(name, description, expirationTime, categoryId) {
    let roomName = this._data?.enteredGuestRoom?.roomName ?? "";
    this._catalog?.openRoomAdsExtendPage("room_ad", name, description, roomName, expirationTime, categoryId);
  }
  performTagSearch(tag) {
    if (tag.includes(" ")) {
      tag = `"${tag}"`;
    }
    this._mainViewCtrl?.startSearch(Tabs.TAB_SEARCH, Tabs.SEARCHTYPE_TAG_SEARCH, tag);
    this.trackNavigationDataPoint("Search", "search.tag", tag);
    this._mainViewCtrl?.mainWindow?.activate();
  }
  performTextSearch(text) {
    this._mainViewCtrl?.startSearch(Tabs.TAB_SEARCH, Tabs.SEARCHTYPE_TEXT_SEARCH, text);
    this.trackNavigationDataPoint("Search", "search", text);
    this._mainViewCtrl?.mainWindow?.activate();
    this._mainViewCtrl?.searchInput?.setText(text, Tabs.SEARCHTYPE_TEXT_SEARCH);
  }
  performGuildBaseSearch() {
    this._mainViewCtrl?.startSearch(Tabs.TAB_SEARCH, Tabs.SEARCHTYPE_GUILD_BASES, "");
  }
  performCompetitionRoomsSearch(goalId, pageIndex) {
    if (this._data != null) {
      this._data.competitionRoomsData = new CompetitionRoomsData(null, goalId, pageIndex);
    }
    this._mainViewCtrl?.startSearch(Tabs.TAB_SEARCH, Tabs.SEARCHTYPE_COMPETITION_ROOMS, "");
  }
  showOwnRooms() {
    this.showMeTab(Tabs.SEARCHTYPE_MY_ROOMS);
  }
  showFavouriteRooms() {
    this.showMeTab(Tabs.SEARCHTYPE_MY_FAVOURITES);
  }
  showHistoryRooms() {
    this.showMeTab(Tabs.SEARCHTYPE_MY_HISTORY);
  }
  showFrequentRooms() {
    this.showMeTab(Tabs.SEARCHTYPE_MY_FREQUENT_HISTORY);
  }
  trackNavigationDataPoint(type, action, extraString = "", extraInt = 0) {
    this._tracking?.trackEventLog("Navigation", type, action, extraString, extraInt);
  }
  trackGoogle(category, action) {
    this._tracking?.trackGoogle(category, action);
  }
  openNavigator(position = null) {
    this._mainViewCtrl?.openAtPosition(position);
  }
  closeNavigator() {
    this._mainViewCtrl?.close();
  }
  goToMainView() {
    this._roomCreateViewCtrl?.hide();
    this._roomInfoViewCtrl?.close();
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (!(parts.length < 2))
      switch (parts[1]) {
        case "raidprotection":
          this._raidProtectionSettingsController.openFromLink(parts.length === 3 ? parts[2] : null);
          break;
        case "goto":
          if (parts[2] === "home") {
            this.goToHomeRoom();
          } else {
            if ((Number(parts[2]) || 0) > 0) {
              this.goToPrivateRoom(Number(parts[2]));
            } else {
              if (parts[2] != null) {
                this.send(new ForwardToSomeRoomMessageComposer(parts[2]));
              }
            }
          }
          break;
        case "search":
          if (parts[2] != null) {
            this.performTextSearch(parts[2]);
          }
          break;
        case "tag":
          if (parts[2] != null) {
            this.performTagSearch(parts[2]);
          }
          break;
        case "tab":
          if (parts[2] != null) {
            this._tabs?.setSelectedTab(Tabs.tabIdFromName(parts[2], Tabs.TAB_ROOMS));
            this.openNavigator(null);
          }
          break;
        case "report":
          if (parts.length > 3) {
            this.enterRoomWebRequest(parts[2] ?? "", true, parts[3] ?? null);
          }
          break;
      }
  }
  showToolbarHover(position) {
    if (this._toolbarHoverCtrl == null) {
      this._toolbarHoverCtrl = new ToolbarHoverCtrl(this);
    }
    this._toolbarHoverCtrl.show(position);
  }
  hideToolbarHover(delayed) {
    if (this._toolbarHoverCtrl != null) {
      if (delayed) {
        this._toolbarHoverCtrl.hideDelayed();
      } else {
        this._toolbarHoverCtrl.hide();
      }
    }
  }
  isPerkAllowed(perk) {
    return this._sessionData?.isPerkAllowed(perk) ?? false;
  }
  canRateRoom() {
    return this._data?.canRate ?? false;
  }
  isFavouriteRoom(flatId) {
    return this._data?.isRoomFavourite(flatId) ?? false;
  }
  isRoomHome(flatId) {
    return this._data?.isRoomHome(flatId) ?? false;
  }
  toggleRoomInfoVisibility() {
    this._roomInfoViewCtrl?.toggle();
  }
  showMeTab(searchType) {
    this._mainViewCtrl?.startSearch(Tabs.TAB_ME, searchType);
    this._tabs?.getTab(Tabs.TAB_ME)?.tabPageDecorator.setSubSelection(searchType);
  }
  handleRoomSessionCreatedEvent = __name((event) => {
    this._roomInfoViewCtrl?.close();
  }, "handleRoomSessionCreatedEvent");
  onHabboToolbarEvent = __name((event) => {
    if (event.type === HabboToolbarEvent.TOOLBAR_CLICK)
      switch (event.iconId) {
        case HabboToolbarIconEnum.ROOMINFO:
          this.toggleRoomInfoVisibility();
          break;
        case HabboToolbarIconEnum.NAVIGATOR_ME_TAB:
          this.showOwnRooms();
          break;
        case HabboToolbarIconEnum.GAMES:
          if (this.getBoolean("game.center.enabled")) {
            this.closeNavigator();
          }
          break;
        case HabboToolbarIconEnum.HOME:
          this.goToHomeRoom();
          break;
      }
  }, "onHabboToolbarEvent");
  onPerksUpdated = __name((event) => {
    if (this._sessionData?.isPerkAllowed("NAVIGATOR_PHASE_TWO_2014")) {
      this.context.removeLinkEventTracker(this);
    } else {
      if (
        this._mainViewCtrl != null &&
        this._mainViewCtrl.isPhaseOneNavigator !== this.isPerkAllowed("NAVIGATOR_PHASE_ONE_2014")
      ) {
        this._mainViewCtrl.close();
      }
      this.context.addLinkEventTracker(this);
    }
  }, "onPerksUpdated");
};
