var HabboTracking = class HabboTracking extends Component {
  static {
    __name(this, "HabboTracking");
  }
  static ERROR_DATA_FLAG_COUNT = 11;
  static _instance = null;
  _errorDataFlags;
  _crashed = false;
  _roomEnterTracked = false;
  _currentTime = -1;
  _invalidTimeCount = 0;
  _timeLeapCount = 0;
  _roomActionTimer = null;
  _roomActionReportCount = 0;
  _trackedRoomId = -1;
  onceTrackedEvents = [];
  static getInstance() {
    return this._instance;
  }
  constructor(e, t = 0, r = null) {
    let a = HabboTracking._instance == null;
    (super(e, t, r),
      a && (HabboTracking._instance = this),
      (this._errorDataFlags = new Array(HabboTracking.ERROR_DATA_FLAG_COUNT).fill(0)));
    let s = "development";
    (e.root.events?.addEventListener?.(Component.COMPONENT_EVENT_ERROR, this._onError),
      ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_CLIENT_START_TIME, Date.now().toString()),
      ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_USER_AGENT, s),
      ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_CAPABILITIES, Capabilities.serverString),
      ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_IS_IN_ROOM, String(!1)),
      ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_LAST_VISITED_ROOM, String(0)),
      this.registerUpdateReceiver(this, 1));
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communication = e;
      }),
      new ComponentDependency(
        new IIDHabboConfigurationManager(),
        (e) => {
          if (e != null) {
            this.setErrorContextFlag(1, 0);
          }
        },
        false,
        [{ type: FlashEvent.COMPLETE, callback: __name((e) => this.handleConfigurationComplete(e), "callback") }],
      ),
      new ComponentDependency(
        new IIDHabboLocalizationManager(),
        (e) => {
          if (e != null) {
            this.setErrorContextFlag(1, 1);
          }
        },
        false,
      ),
      new ComponentDependency(new IIDHabboWindowManager(), null, false, [
        {
          type: HabboWindowTrackingEvent.HABBO_WINDOW_TRACKING_EVENT_INPUT,
          callback: __name((e) => this.onWindowTrackingEvent(e), "callback"),
        },
        {
          type: HabboWindowTrackingEvent.HABBO_WINDOW_TRACKING_EVENT_RENDER,
          callback: __name((e) => this.onWindowTrackingEvent(e), "callback"),
        },
        {
          type: HabboWindowTrackingEvent.HABBO_WINDOW_TRACKING_EVENT_SLEEP,
          callback: __name((e) => this.onWindowTrackingEvent(e), "callback"),
        },
      ]),
      new ComponentDependency(new IIDHabboNavigator(), null, false, [
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_CLOSED,
          callback: __name((e) => this.onNavigatorTrackingEvent(e), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_EVENTS,
          callback: __name((e) => this.onNavigatorTrackingEvent(e), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_ROOMS,
          callback: __name((e) => this.onNavigatorTrackingEvent(e), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_ME,
          callback: __name((e) => this.onNavigatorTrackingEvent(e), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCH,
          callback: __name((e) => this.onNavigatorTrackingEvent(e), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_OFFICIAL,
          callback: __name((e) => this.onNavigatorTrackingEvent(e), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_MY_FAVOURITES,
          callback: __name((e) => this.onNavigatorTrackingEvent(e), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_MY_FRIENDS_ROOMS,
          callback: __name((e) => this.onNavigatorTrackingEvent(e), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_MY_HISTORY,
          callback: __name((e) => this.onNavigatorTrackingEvent(e), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_MY_ROOMS,
          callback: __name((e) => this.onNavigatorTrackingEvent(e), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_OFFICIALROOMS,
          callback: __name((e) => this.onNavigatorTrackingEvent(e), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_POPULAR_ROOMS,
          callback: __name((e) => this.onNavigatorTrackingEvent(e), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_ROOMS_WHERE_MY_FRIENDS_ARE,
          callback: __name((e) => this.onNavigatorTrackingEvent(e), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_ROOMS_WITH_HIGHEST_SCORE,
          callback: __name((e) => this.onNavigatorTrackingEvent(e), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_TAG_SEARCH,
          callback: __name((e) => this.onNavigatorTrackingEvent(e), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_TEXT_SEARCH,
          callback: __name((e) => this.onNavigatorTrackingEvent(e), "callback"),
        },
        {
          type: HabboRoomSettingsTrackingEvent.HABBO_ROOM_SETTINGS_TRACKING_EVENT_CLOSED,
          callback: __name((e) => this.onRoomSettingsTrackingEvent(e), "callback"),
        },
        {
          type: HabboRoomSettingsTrackingEvent.HABBO_ROOM_SETTINGS_TRACKING_EVENT_DEFAULT,
          callback: __name((e) => this.onRoomSettingsTrackingEvent(e), "callback"),
        },
        {
          type: HabboRoomSettingsTrackingEvent.HABBO_ROOM_SETTINGS_TRACKING_EVENT_ADVANCED,
          callback: __name((e) => this.onRoomSettingsTrackingEvent(e), "callback"),
        },
        {
          type: HabboRoomSettingsTrackingEvent.HABBO_ROOM_SETTINGS_TRACKING_EVENT_THUMBS,
          callback: __name((e) => this.onRoomSettingsTrackingEvent(e), "callback"),
        },
        { type: HabboToolbarEvent.ZOOM_TOGGLE, callback: __name((e) => this.onZoomToggle(e), "callback") },
      ]),
      new ComponentDependency(new IIDHabboCatalog(), null, false, [
        {
          type: CatalogPageOpenedEvent.CATALOG_PAGE_OPENED,
          callback: __name((e) => this.onCatalogPageOpened(e), "callback"),
        },
        {
          type: HabboCatalogTrackingEvent.HABBO_CATALOG_TRACKING_EVENT_OPEN,
          callback: __name((e) => this.onCatalogTrackingEvent(e), "callback"),
        },
        {
          type: HabboCatalogTrackingEvent.HABBO_CATALOG_TRACKING_EVENT_CLOSE,
          callback: __name((e) => this.onCatalogTrackingEvent(e), "callback"),
        },
        {
          type: CatalogFurniPurchaseEvent.CATALOG_FURNI_PURCHASE,
          callback: __name((e) => this.onCatalogTrackingEvent(e), "callback"),
        },
      ]),
      new ComponentDependency(new IIDHabboInventory(), null, false, [
        {
          type: HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_CLOSED,
          callback: __name((e) => this.onInventoryTrackingEvent(e), "callback"),
        },
        {
          type: HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_FURNI,
          callback: __name((e) => this.onInventoryTrackingEvent(e), "callback"),
        },
        {
          type: HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_POSTERS,
          callback: __name((e) => this.onInventoryTrackingEvent(e), "callback"),
        },
        {
          type: HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_BADGES,
          callback: __name((e) => this.onInventoryTrackingEvent(e), "callback"),
        },
        {
          type: HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_ACHIEVEMENTS,
          callback: __name((e) => this.onInventoryTrackingEvent(e), "callback"),
        },
        {
          type: HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_TRADING,
          callback: __name((e) => this.onInventoryTrackingEvent(e), "callback"),
        },
      ]),
      new ComponentDependency(new IIDHabboFriendList(), null, false, [
        {
          type: HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_CLOSED,
          callback: __name((e) => this.onFriendlistTrackingEvent(e), "callback"),
        },
        {
          type: HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_FRIENDS,
          callback: __name((e) => this.onFriendlistTrackingEvent(e), "callback"),
        },
        {
          type: HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_SEARCH,
          callback: __name((e) => this.onFriendlistTrackingEvent(e), "callback"),
        },
        {
          type: HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_REQUEST,
          callback: __name((e) => this.onFriendlistTrackingEvent(e), "callback"),
        },
        {
          type: HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_MINIMIZED,
          callback: __name((e) => this.onFriendlistTrackingEvent(e), "callback"),
        },
      ]),
      new ComponentDependency(new IIDHabboHelp(), null, false, [
        {
          type: HabboHelpTrackingEvent.HABBO_HELP_TRACKING_EVENT_CLOSED,
          callback: __name((e) => this.onHelpTrackingEvent(e), "callback"),
        },
        {
          type: HabboHelpTrackingEvent.HABBO_HELP_TRACKING_EVENT_DEFAULT,
          callback: __name((e) => this.onHelpTrackingEvent(e), "callback"),
        },
      ]),
      new ComponentDependency(
        new IIDRoomEngine(),
        (e) => {
          this._roomEngine = e;
        },
        false,
        [
          {
            type: RoomObjectRoomAdEvent.ROOM_AD_FURNI_CLICK,
            callback: __name((e) => this.onRoomAdClick(e), "callback"),
          },
          { type: RoomEngineEvent.ROOM_INITIALIZED, callback: __name((e) => this.onRoomAction(e), "callback") },
          { type: RoomEngineEvent.ROOM_DISPOSED, callback: __name((e) => this.onRoomAction(e), "callback") },
        ],
      ),
      new ComponentDependency(new IIDHabboAdManager(), null, false, [
        { type: AdEvent.ROOM_AD_SHOW, callback: __name((e) => this.onRoomAdLoad(e), "callback") },
      ]),
      new ComponentDependency(new IIDHabboToolbar(), null, false, [
        { type: HabboToolbarEvent.TOOLBAR_CLICK, callback: __name((e) => this.trackToolbarClick(e), "callback") },
      ]),
    ]);
  }
  initComponent() {
    this._latencyTracker = new LatencyTracker(this);
    this._performanceTracker = new PerformanceTracker(this);
    this._framerateTracker = new FramerateTracker(this);
    this._lagWarningLogger = new LagWarningLogger(this);
    this._toolbarClickTracker = new ToolbarClickTracker(this);
    this._messageEvents = [];
    this.addMessageEvent(new AuthenticationOKMessageEvent(this.onAuthOK));
    this.addMessageEvent(new RoomEntryInfoMessageEvent(this.onRoomEntryInfoMessage));
    this.addMessageEvent(new HabboAchievementNotificationMessageEvent(this.onAchievementNotification));
    this.addMessageEvent(new LatencyPingResponseMessageEvent(this.onLatencyPingResponse));
    let e = this.context.events;
    e.addEventListener?.(HabboCommunicationEvent.INIT, this.onConnectionEvent);
    e.addEventListener?.(HabboCommunicationEvent.ESTABLISHED, this.onConnectionEvent);
    e.addEventListener?.(HabboCommunicationEvent.HANDSHAKING, this.onConnectionEvent);
    e.addEventListener?.(HabboCommunicationEvent.HANDSHAKED, this.onConnectionEvent);
    e.addEventListener?.(HabboCommunicationEvent.HANDSHAKE_FAIL, this.onConnectionEvent);
    e.addEventListener?.(HabboCommunicationEvent.AUTHENTICATED, this.onConnectionEvent);
    e.addEventListener?.(HabboHotelViewEvent.START_LOAD, this.onHotelViewEvent);
    e.addEventListener?.(HabboHotelViewEvent.ERROR, this.onHotelViewEvent);
    e.addEventListener?.(HabboHotelViewEvent.LOADED, this.onHotelViewEvent);
  }
  dispose() {
    if (!this.disposed) {
      if (HabboTracking._instance === this) {
        HabboTracking._instance = null;
      }
      this.removeUpdateReceiver(this);
      if (this._messageEvents != null && this._communication != null)
        for (let e of this._messageEvents) this._communication.removeHabboConnectionMessageEvent(e);
      if (this._roomActionTimer != null) {
        this._roomActionTimer.stop();
        this._roomActionTimer.removeEventListener?.(TimerEvent.TIMER, this.onRoomActionTimerEvent);
        this._roomActionTimer = null;
      }
      this._latencyTracker?.dispose();
      this._latencyTracker = null;
      this._performanceTracker = null;
      this._framerateTracker = null;
      this._lagWarningLogger = null;
      this._toolbarClickTracker = null;
      this._messageEvents = null;
      super.dispose();
    }
  }
  legacyTrackGoogle(e, t, r = null) {
    try {
      if (ExternalInterface.available) {
        ExternalInterface.call("FlashExternalInterface.legacyTrack", e, t, r ?? []);
      }
    } catch {}
  }
  trackGoogle(e, t, r = -1) {
    try {
      if (ExternalInterface.available) {
        ExternalInterface.call("FlashExternalInterface.track", e, t, r);
      }
    } catch {}
  }
  trackEventLog(e, t, r, a = "", s = 0) {
    if (this._communication?.connection != null && this._communication.connection.connected) {
      this._communication.connection.send(new EventLogMessageComposer(e, t, r, a, s));
    }
  }
  trackEventLogOncePerSession(e, t, r, a = "", s = 0) {
    let o = `${e}${t}${r}`;
    if (!this.onceTrackedEvents.includes(o)) {
      this.trackEventLog(e, t, r, a, s);
      this.onceTrackedEvents.push(o);
    }
  }
  trackTalentTrackOpen(e, t) {
    this.trackEventLog("Talent", e, "talent.open", t);
  }
  logError(e) {
    try {
      if (ExternalInterface.available) {
        ExternalInterface.call("FlashExternalInterface.logError", e);
      }
    } catch {}
  }
  chatLagDetected(e) {
    this._lagWarningLogger?.chatLagDetected(e);
  }
  update(e) {
    let t = getTimer();
    if (this._currentTime > -1 && t < this._currentTime) {
      this._invalidTimeCount++;
      ErrorReportStorage.addDebugData("Invalid time counter", `Invalid times: ${this._invalidTimeCount}`);
    }
    if (this._currentTime > -1 && t - this._currentTime > 15 * 1e3) {
      this._timeLeapCount++;
      ErrorReportStorage.addDebugData("Time leap counter", `Time leaps: ${this._timeLeapCount}`);
    }
    this._currentTime = t;
    this._performanceTracker?.update(e, this._currentTime);
    this._latencyTracker?.update(e, this._currentTime);
    this._framerateTracker?.trackUpdate(e, this._currentTime);
    this._lagWarningLogger?.update(this._currentTime);
  }
  get latencyPingMs() {
    return this._latencyTracker?.latestLatency ?? -1;
  }
  get communication() {
    return this._communication;
  }
  send(e) {
    if (this._communication?.connection != null && this._communication.connection.connected) {
      this._communication.connection.send(e);
    }
  }
  trackLoginStep(e, t = null) {
    if (this.getBoolean("processlog.enabled"))
      try {
        if (ExternalInterface.available) {
          if (t != null) {
            ExternalInterface.call("FlashExternalInterface.logLoginStep", e, t);
          } else {
            ExternalInterface.call("FlashExternalInterface.logLoginStep", e);
          }
        }
      } catch {}
  }
  addMessageEvent(e) {
    if (!(this._communication == null || this._messageEvents == null)) {
      this._messageEvents.push(this._communication.addHabboConnectionMessageEvent(e));
    }
  }
  setErrorContextFlag(e, t) {
    this._errorDataFlags[t] = e;
  }
  loadConversionTrackingFrame() {
    try {
      if (ExternalInterface.available) {
        ExternalInterface.call("FlashExternalInterface.loadConversionTrackingFrame");
      }
    } catch {}
  }
  storeErrorDetails(e) {
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_IS_FATAL, e.critical.toString());
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_CLIENT_CRASH_TIME, Date.now().toString());
    let t = "";
    for (let r of this._errorDataFlags) t += String(r);
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_CONTEXT, t);
    if (this._performanceTracker != null) {
      ErrorReportStorage.setParameter(
        HabboErrorVariableEnum.ERROR_VARIABLE_FLASH_VERSION,
        this._performanceTracker.flashVersion,
      );
      ErrorReportStorage.setParameter(
        HabboErrorVariableEnum.ERROR_VARIABLE_AVERAGE_UPDATE_INTERVAL,
        String(this._performanceTracker.averageUpdateInterval),
      );
    }
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_PARAM_KEY_DESCRIPTION, e.message);
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_PARAM_KEY_CATEGORY, String(e.category));
    if (e.error != null) {
      let r = Exception.getChainedStackTrace(e.error);
      if (r != null) {
        ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_PARAM_KEY_DATA, r);
      }
    }
    this._communication?.setMessageQueueErrorDebugData();
    ErrorReportStorage.addDebugData(
      "Flash memory usage",
      `Memory usage: ${Math.round(System.totalMemory / (1024 * 1024))} MB`,
    );
  }
  getAliasFromAdTechUrl(e) {
    let t = e.match(/;alias=([^;]+)/);
    return t != null && t.length > 1 ? t[1] : "unknown";
  }
  onHotelViewEvent = __name((e) => {
    switch (e.type) {
      case HabboHotelViewEvent.START_LOAD:
        this.trackLoginStep(HabboLoginTrackingStep.HOTELVIEW_LOAD_START);
        break;
      case HabboHotelViewEvent.LOADED:
        this.trackLoginStep(HabboLoginTrackingStep.HOTELVIEW_LOAD_OK);
        break;
      case HabboHotelViewEvent.ERROR:
        this.trackLoginStep(HabboLoginTrackingStep.HOTELVIEW_LOAD_FAILED);
        break;
    }
  }, "onHotelViewEvent");
  onConnectionEvent = __name((e) => {
    switch (e.type) {
      case HabboCommunicationEvent.INIT:
        this.trackLoginStep(HabboLoginTrackingStep.CONNECTION_INIT);
        break;
      case HabboCommunicationEvent.ESTABLISHED:
        this.trackLoginStep(HabboLoginTrackingStep.CONNECTION_ESTABLISHED, String(this._communication?.port ?? 0));
        break;
      case HabboCommunicationEvent.HANDSHAKING:
        this.trackLoginStep(HabboLoginTrackingStep.HANDSHAKING);
        break;
      case HabboCommunicationEvent.HANDSHAKE_FAIL:
        this.trackLoginStep(HabboLoginTrackingStep.HANDSHAKE_FAIL);
        break;
      case HabboCommunicationEvent.HANDSHAKED:
        this.setErrorContextFlag(2, 0);
        this.trackLoginStep(HabboLoginTrackingStep.HANDSHAKED);
        break;
      case HabboCommunicationEvent.AUTHENTICATED:
        this.setErrorContextFlag(3, 0);
        this.loadConversionTrackingFrame();
        this.trackLoginStep(HabboLoginTrackingStep.AUTHENTICATED);
        break;
    }
    this.context.events.removeEventListener?.(e.type, this.onConnectionEvent);
  }, "onConnectionEvent");
  onWindowTrackingEvent(e) {
    switch (e.type) {
      case HabboWindowTrackingEvent.HABBO_WINDOW_TRACKING_EVENT_SLEEP:
        this.setErrorContextFlag(0, 3);
        break;
      case HabboWindowTrackingEvent.HABBO_WINDOW_TRACKING_EVENT_RENDER:
        this.setErrorContextFlag(1, 3);
        break;
      case HabboWindowTrackingEvent.HABBO_WINDOW_TRACKING_EVENT_INPUT:
        this.setErrorContextFlag(2, 3);
        break;
    }
  }
  _onError = __name((e) => {
    this.storeErrorDetails(e);
    if (e.critical) {
      this._crashed = true;
    }
    this.logError(this.context.root.getLastErrorMessage());
  }, "_onError");
  onNavigatorTrackingEvent(e) {
    switch (e.type) {
      case HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_CLOSED:
        this.setErrorContextFlag(0, 4);
        break;
      case HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_EVENTS:
        this.setErrorContextFlag(1, 4);
        break;
      case HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_ROOMS:
        this.setErrorContextFlag(2, 4);
        break;
      case HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_ME:
        this.setErrorContextFlag(3, 4);
        break;
      case HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_OFFICIAL:
        this.setErrorContextFlag(4, 4);
        break;
      case HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCH:
        this.setErrorContextFlag(5, 4);
        break;
      case HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_MY_FAVOURITES:
        this.legacyTrackGoogle("navigator", "my_favorites");
        break;
      case HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_MY_FRIENDS_ROOMS:
        this.legacyTrackGoogle("navigator", "my_friends_rooms");
        break;
      case HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_MY_HISTORY:
        this.legacyTrackGoogle("navigator", "my_history");
        break;
      case HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_MY_ROOMS:
        this.legacyTrackGoogle("navigator", "my_rooms");
        break;
      case HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_OFFICIALROOMS:
        this.legacyTrackGoogle("navigator", "official_rooms");
        break;
      case HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_POPULAR_ROOMS:
        this.legacyTrackGoogle("navigator", "popular_rooms");
        break;
      case HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_ROOMS_WHERE_MY_FRIENDS_ARE:
        this.legacyTrackGoogle("navigator", "rooms_where_my_friends_are");
        break;
      case HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_ROOMS_WITH_HIGHEST_SCORE:
        this.legacyTrackGoogle("navigator", "highest_score");
        break;
      case HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_TAG_SEARCH:
        this.legacyTrackGoogle("navigator", "tag_search");
        break;
      case HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_TEXT_SEARCH:
        this.legacyTrackGoogle("navigator", "text_search");
        break;
    }
  }
  onRoomSettingsTrackingEvent(e) {
    switch (e.type) {
      case HabboRoomSettingsTrackingEvent.HABBO_ROOM_SETTINGS_TRACKING_EVENT_CLOSED:
        this.setErrorContextFlag(0, 7);
        break;
      case HabboRoomSettingsTrackingEvent.HABBO_ROOM_SETTINGS_TRACKING_EVENT_DEFAULT:
        this.setErrorContextFlag(1, 7);
        break;
      case HabboRoomSettingsTrackingEvent.HABBO_ROOM_SETTINGS_TRACKING_EVENT_ADVANCED:
        this.setErrorContextFlag(2, 7);
        break;
    }
  }
  onInventoryTrackingEvent(e) {
    switch (e.type) {
      case HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_CLOSED:
        this.setErrorContextFlag(0, 5);
        break;
      case HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_FURNI:
        this.setErrorContextFlag(1, 5);
        break;
      case HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_POSTERS:
        this.setErrorContextFlag(2, 5);
        break;
      case HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_BADGES:
        this.setErrorContextFlag(3, 5);
        break;
      case HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_ACHIEVEMENTS:
        this.setErrorContextFlag(4, 5);
        break;
      case HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_TRADING:
        this.setErrorContextFlag(5, 5);
        break;
    }
  }
  onAchievementNotification = __name((e) => {
    let t = ClassUtils.getParserAs(e, HabboAchievementNotificationMessageParser);
    if (t == null) return;
    let r = t.data?.badgeCode;
    if (r != null) {
      this.legacyTrackGoogle("achievement", "achievement", [r]);
    }
  }, "onAchievementNotification");
  onCatalogPageOpened(e) {
    this.legacyTrackGoogle("catalogue", "page", [e.pageLocalization]);
  }
  onCatalogTrackingEvent(e) {
    switch (e.type) {
      case HabboCatalogTrackingEvent.HABBO_CATALOG_TRACKING_EVENT_OPEN:
        this.setErrorContextFlag(1, 9);
        break;
      case HabboCatalogTrackingEvent.HABBO_CATALOG_TRACKING_EVENT_CLOSE:
        this.setErrorContextFlag(0, 9);
        break;
    }
  }
  onFriendlistTrackingEvent(e) {
    switch (e.type) {
      case HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_CLOSED:
        this.setErrorContextFlag(0, 6);
        break;
      case HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_FRIENDS:
        this.setErrorContextFlag(1, 6);
        break;
      case HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_SEARCH:
        this.setErrorContextFlag(2, 6);
        break;
      case HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_REQUEST:
        this.setErrorContextFlag(3, 6);
        break;
      case HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_MINIMIZED:
        this.setErrorContextFlag(4, 6);
        break;
    }
  }
  onHelpTrackingEvent(e) {
    switch (e.type) {
      case HabboHelpTrackingEvent.HABBO_HELP_TRACKING_EVENT_CLOSED:
        this.setErrorContextFlag(0, 10);
        break;
      case HabboHelpTrackingEvent.HABBO_HELP_TRACKING_EVENT_DEFAULT:
        this.setErrorContextFlag(1, 10);
        break;
    }
  }
  onAuthOK = __name((e) => {
    this.legacyTrackGoogle("authentication", "authok");
  }, "onAuthOK");
  onLatencyPingResponse = __name((e) => {
    this._latencyTracker?.onPingResponse(e);
  }, "onLatencyPingResponse");
  onRoomEntryInfoMessage = __name((e) => {
    if (!this._roomEnterTracked) {
      this.trackLoginStep(HabboLoginTrackingStep.ROOM_ENTER);
      this._roomEnterTracked = true;
    }
    let t = ClassUtils.getParserAs(e, RoomEntryInfoMessageParser);
    if (t != null) {
      ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_LAST_VISITED_ROOM, String(t.guestRoomId));
      ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_IS_IN_ROOM, String(true));
      this.legacyTrackGoogle("navigator", "private", [t.guestRoomId]);
    }
  }, "onRoomEntryInfoMessage");
  handleConfigurationComplete(e) {
    this._latencyTracker?.init();
  }
  onRoomAdLoad(e) {
    this.legacyTrackGoogle("room_ad", "show", [this.getAliasFromAdTechUrl(e.clickUrl)]);
  }
  onRoomAdClick(e) {
    this.legacyTrackGoogle("room_ad", "click", [this.getAliasFromAdTechUrl(e.clickUrl)]);
  }
  onRoomAction(e) {
    if (e.type === RoomEngineEvent.ROOM_INITIALIZED) {
      if (this._roomActionTimer == null) {
        this._trackedRoomId = e.roomId;
        this._roomActionTimer = new Timer(60 * 1e3, 1);
        this._roomActionTimer.addEventListener?.(TimerEvent.TIMER, this.onRoomActionTimerEvent);
        this._roomActionTimer.start();
      }
    } else {
      if (e.type === RoomEngineEvent.ROOM_DISPOSED && this._roomActionTimer != null) {
        this._roomActionTimer.removeEventListener?.(TimerEvent.TIMER, this.onRoomActionTimerEvent);
        this._roomActionTimer.stop();
        this._roomActionTimer = null;
        this._trackedRoomId = -1;
      }
    }
  }
  onRoomActionTimerEvent = __name((e) => {
    if (!this.disposed && !this._crashed && this._communication != null && this._framerateTracker != null) {
      let t = null;
      if (this._roomEngine != null) {
        let r = this._roomEngine.getRoomObjectCount(
          this._roomEngine.activeRoomId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
        );
        let a =
          this._roomEngine.getRoomObjectCount(
            this._roomEngine.activeRoomId,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          ) +
          this._roomEngine.getRoomObjectCount(
            this._roomEngine.activeRoomId,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
          );
        t = `Avatars: ${r}, Objects: ${a}`;
      }
      this.trackEventLog(
        "ClientPerformance",
        String(this._framerateTracker.frameRate),
        "fps",
        t ?? "",
        this._trackedRoomId,
      );
      this._roomActionReportCount++;
    }
  }, "onRoomActionTimerEvent");
  trackToolbarClick(e) {
    this._toolbarClickTracker?.track(e.iconName);
  }
  onZoomToggle(e) {
    this._toolbarClickTracker?.track(e.type);
  }
};
