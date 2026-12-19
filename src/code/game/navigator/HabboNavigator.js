var HabboNavigator = class extends Component {
  static {
    __name(this, "HabboNavigator");
  }
  _toolbarHoverCtrl = null;
  _webRoomReport = true;
  _webRoomReportedName = null;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communication = e;
      }),
      new ComponentDependency(new IIDHabboConfigurationManager(), (e) => {
        this._configuration = e;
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
        [{ type: HabboToolbarEvent.TOOLBAR_CLICK, callback: __name((e) => this.onHabboToolbarEvent(e), "callback") }],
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
        [{ type: PerksUpdatedEvent.PERKS_UPDATED, callback: __name((e) => this.onPerksUpdated(e), "callback") }],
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
    let e = this._roomSessionManager?.events;
    this.onRoomSessionCreatedEvent ??= (r) => this.handleRoomSessionCreatedEvent(r);
    e?.addEventListener?.(RoomSessionEvent.CREATED, this.onRoomSessionCreatedEvent);
    this._raidProtectionSettingsController = new RaidProtectionSettingsController(this, this._configuration);
    if (!this._sessionData?.isPerkAllowed("NAVIGATOR_PHASE_TWO_2014")) {
      this.context.addLinkEventTracker(this);
    }
    let t = this.getProperty("navigator.default_tab");
    if (this.getInteger("new.identity", 0) > 0) {
      t = this.getProperty("new.identity.navigator.default_tab");
    }
    this._tabs.setSelectedTab(Tabs.tabIdFromName(t, Tabs.TAB_ROOMS));
    this._roomSettingsCtrl = new RoomSettingsCtrl(this);
    if (ExternalInterface.available) {
      globalThis[HabboWebTools.GOTO_ROOM_FROM_WEB_CALLBACK] = (...r) => this.enterRoomWebRequest(...r);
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
  enterRoomWebRequest = __name((e, t = false, r = null) => {
    this._webRoomReport = t;
    this._webRoomReportedName = r;
    this.send(new ConvertGlobalRoomIdMessageComposer(e));
  }, "enterRoomWebRequest");
  startRoomCreation() {
    this._roomCreateViewCtrl?.show();
  }
  goToPrivateRoom(e) {
    this.send(new GetGuestRoomMessageComposer(e, false, true));
  }
  removeRoomRights(e) {
    this.send(new RemoveOwnRoomRightsRoomMessageComposer(e));
  }
  hasRoomRightsButIsNotOwner(e) {
    let t = this._roomSessionManager?.getSession(e) ?? null;
    return t?.roomControllerLevel === RoomControllerLevelEnum.ROOM_CONTROLLER && !t.isRoomOwner;
  }
  goToRoomNetwork(e, t) {
    this._roomInfoViewCtrl?.close();
    let r = t && (this._data?.homeRoomId ?? 0) > 0 ? this._data.homeRoomId : 0;
    this._roomSessionManager?.gotoRoomNetwork(e, r);
  }
  goToRoom(e, t, r = "", a = -1, s = false) {
    if (t) {
      this._mainViewCtrl?.close();
    }
    this._roomSessionManager?.gotoRoom(e, r, "", s);
    let o = this._tabs?.getSelected() ?? null;
    if (o == null) return;
    let d = a > -1 ? a + 1 : 0;
    switch (o.id) {
      case Tabs.TAB_OFFICIAL:
        this.trackNavigationDataPoint(o.tabPageDecorator.filterCategory ?? "", "go.official", String(e), d);
        break;
      case Tabs.TAB_ME:
        this.trackNavigationDataPoint(o.tabPageDecorator.filterCategory ?? "", "go.me", String(e), d);
        break;
      case Tabs.TAB_ROOMS:
        this.trackNavigationDataPoint(o.tabPageDecorator.filterCategory ?? "", "go.rooms", String(e), d);
        break;
      case Tabs.TAB_EVENTS:
        this.trackNavigationDataPoint("Events", "go.events", String(e), d);
        break;
      case Tabs.TAB_SEARCH:
        this.trackNavigationDataPoint("Search", "go.search", String(e), d);
        break;
    }
  }
  goToHomeRoom() {
    return (this._data?.homeRoomId ?? 0) < 1 ? false : (this.goToRoom(this._data?.homeRoomId ?? 0, true), true);
  }
  send(e, t = false) {
    this._communication?.connection.send(e);
  }
  getXmlWindow(e, t = 1) {
    let a = this.assets.getAssetByName(`${e}_xml`)?.content ?? null;
    return a == null
      ? (ErrorReportStorage.addDebugData("HabboNavigator", `Missing xml asset ${e}_xml`), null)
      : (this._windowManager?.buildFromXML(a, t) ?? null);
  }
  getText(e) {
    let t = this._localization?.getLocalization(e) ?? "";
    return t !== "" ? t : e;
  }
  registerParameter(e, t, r, a = "%") {
    return this._localization?.registerParameter(e, t, r, a) ?? null;
  }
  getButton(e, t, r, a = 0, s = 0, o = 0) {
    let d = this.getButtonImage(t);
    if (d == null) return null;
    let c = this._windowManager?.createWindow(
      e,
      "",
      HabboWindowType.BITMAP_WRAPPER,
      HabboWindowStyle.NULL,
      HabboWindowParam.INPUT_EVENT_PROCESSOR | HabboWindowParam.USE_PARENT_GRAPHIC_CONTEXT,
      new FlashRectangle(a, s, d.width, d.height),
      r,
      o,
    );
    if (c != null) {
      c.bitmap = d;
      c.disposesBitmap = false;
    }
    return c;
  }
  refreshButton(e, t, r, a, s, o = null) {
    let d = e.findChildByName(t);
    if (d != null) {
      if (!r) {
        d.visible = false;
        return;
      }
      d.id = s;
      d.procedure = a;
      if (d.bitmap == null) {
        d.bitmap = this.getButtonImage(o ?? t);
        d.disposesBitmap = false;
        d.width = d.bitmap?.width ?? d.width;
        d.height = d.bitmap?.height ?? d.height;
      }
      d.visible = true;
    }
  }
  getButtonImage(e, t = "_png") {
    return this.assets.getAssetByName(`${e}${t}`)?.content ?? null;
  }
  openCatalogClubPage(e) {
    this._catalog?.openClubCenter();
  }
  openCatalogRoomAdsPage() {
    this._catalog?.openCatalogPage("room_ad");
  }
  openCatalogRoomAdsExtendPage(e, t, r, a) {
    let s = this._data?.enteredGuestRoom?.roomName ?? "";
    this._catalog?.openRoomAdsExtendPage("room_ad", e, t, s, r, a);
  }
  performTagSearch(e) {
    if (e.includes(" ")) {
      e = `"${e}"`;
    }
    this._mainViewCtrl?.startSearch(Tabs.TAB_SEARCH, Tabs.SEARCHTYPE_TAG_SEARCH, e);
    this.trackNavigationDataPoint("Search", "search.tag", e);
    this._mainViewCtrl?.mainWindow?.activate();
  }
  performTextSearch(e) {
    this._mainViewCtrl?.startSearch(Tabs.TAB_SEARCH, Tabs.SEARCHTYPE_TEXT_SEARCH, e);
    this.trackNavigationDataPoint("Search", "search", e);
    this._mainViewCtrl?.mainWindow?.activate();
    this._mainViewCtrl?.searchInput?.setText(e, Tabs.SEARCHTYPE_TEXT_SEARCH);
  }
  performGuildBaseSearch() {
    this._mainViewCtrl?.startSearch(Tabs.TAB_SEARCH, Tabs.SEARCHTYPE_GUILD_BASES, "");
  }
  performCompetitionRoomsSearch(e, t) {
    if (this._data != null) {
      this._data.competitionRoomsData = new CompetitionRoomsData(null, e, t);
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
  trackNavigationDataPoint(e, t, r = "", a = 0) {
    this._tracking?.trackEventLog("Navigation", e, t, r, a);
  }
  trackGoogle(e, t) {
    this._tracking?.trackGoogle(e, t);
  }
  openNavigator(e = null) {
    this._mainViewCtrl?.openAtPosition(e);
  }
  closeNavigator() {
    this._mainViewCtrl?.close();
  }
  goToMainView() {
    this._roomCreateViewCtrl?.hide();
    this._roomInfoViewCtrl?.close();
  }
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 2))
      switch (t[1]) {
        case "raidprotection":
          this._raidProtectionSettingsController.openFromLink(t.length === 3 ? t[2] : null);
          break;
        case "goto":
          if (t[2] === "home") {
            this.goToHomeRoom();
          } else {
            if ((Number(t[2]) || 0) > 0) {
              this.goToPrivateRoom(Number(t[2]));
            } else {
              if (t[2] != null) {
                this.send(new ForwardToSomeRoomMessageComposer(t[2]));
              }
            }
          }
          break;
        case "search":
          if (t[2] != null) {
            this.performTextSearch(t[2]);
          }
          break;
        case "tag":
          if (t[2] != null) {
            this.performTagSearch(t[2]);
          }
          break;
        case "tab":
          if (t[2] != null) {
            this._tabs?.setSelectedTab(Tabs.tabIdFromName(t[2], Tabs.TAB_ROOMS));
            this.openNavigator(null);
          }
          break;
        case "report":
          if (t.length > 3) {
            this.enterRoomWebRequest(t[2] ?? "", true, t[3] ?? null);
          }
          break;
      }
  }
  showToolbarHover(e) {
    if (this._toolbarHoverCtrl == null) {
      this._toolbarHoverCtrl = new ToolbarHoverCtrl(this);
    }
    this._toolbarHoverCtrl.show(e);
  }
  hideToolbarHover(e) {
    if (this._toolbarHoverCtrl != null) {
      if (e) {
        this._toolbarHoverCtrl.hideDelayed();
      } else {
        this._toolbarHoverCtrl.hide();
      }
    }
  }
  isPerkAllowed(e) {
    return this._sessionData?.isPerkAllowed(e) ?? false;
  }
  canRateRoom() {
    return this._data?.canRate ?? false;
  }
  isFavouriteRoom(e) {
    return this._data?.isRoomFavourite(e) ?? false;
  }
  isRoomHome(e) {
    return this._data?.isRoomHome(e) ?? false;
  }
  toggleRoomInfoVisibility() {
    this._roomInfoViewCtrl?.toggle();
  }
  showMeTab(e) {
    this._mainViewCtrl?.startSearch(Tabs.TAB_ME, e);
    this._tabs?.getTab(Tabs.TAB_ME)?.tabPageDecorator.setSubSelection(e);
  }
  handleRoomSessionCreatedEvent = __name((e) => {
    this._roomInfoViewCtrl?.close();
  }, "handleRoomSessionCreatedEvent");
  onHabboToolbarEvent = __name((e) => {
    if (e.type === HabboToolbarEvent.TOOLBAR_CLICK)
      switch (e.iconId) {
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
  onPerksUpdated = __name((e) => {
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
