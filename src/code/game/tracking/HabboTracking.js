var HabboTracking = class HabboTracking extends Component {
  static {
    __name(this, "HabboTracking");
  }
  static ERROR_DATA_FLAG_COUNT = 11;
  static _instance = null;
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
  constructor(context, flags = 0, assetLibraryCollection = null) {
    let isFirstInstance = HabboTracking._instance == null;
    (super(context, flags, assetLibraryCollection), isFirstInstance && (HabboTracking._instance = this));
    let userAgent = "development";
    (context.root.events?.addEventListener?.(Component.COMPONENT_EVENT_ERROR, this._onError),
      ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_CLIENT_START_TIME, Date.now().toString()),
      ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_USER_AGENT, userAgent),
      ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_CAPABILITIES, Capabilities.serverString),
      ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_IS_IN_ROOM, String(false)),
      ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_LAST_VISITED_ROOM, String(0)),
      this.registerUpdateReceiver(this, 1));
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (communication) => {
        this._communication = communication;
      }),
      new ComponentDependency(
        new IIDHabboConfigurationManager(),
        (configurationManager) => {
          if (configurationManager != null) {
            this.setErrorContextFlag(1, 0);
          }
        },
        false,
        [
          {
            type: FlashEvent.COMPLETE,
            callback: __name((event) => this.handleConfigurationComplete(event), "callback"),
          },
        ],
      ),
      new ComponentDependency(
        new IIDHabboLocalizationManager(),
        (localizationManager) => {
          if (localizationManager != null) {
            this.setErrorContextFlag(1, 1);
          }
        },
        false,
      ),
      new ComponentDependency(new IIDHabboWindowManager(), null, false, [
        {
          type: HabboWindowTrackingEvent.HABBO_WINDOW_TRACKING_EVENT_INPUT,
          callback: __name((event) => this.onWindowTrackingEvent(event), "callback"),
        },
        {
          type: HabboWindowTrackingEvent.HABBO_WINDOW_TRACKING_EVENT_RENDER,
          callback: __name((event) => this.onWindowTrackingEvent(event), "callback"),
        },
        {
          type: HabboWindowTrackingEvent.HABBO_WINDOW_TRACKING_EVENT_SLEEP,
          callback: __name((event) => this.onWindowTrackingEvent(event), "callback"),
        },
      ]),
      new ComponentDependency(new IIDHabboNavigator(), null, false, [
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_CLOSED,
          callback: __name((event) => this.onNavigatorTrackingEvent(event), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_EVENTS,
          callback: __name((event) => this.onNavigatorTrackingEvent(event), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_ROOMS,
          callback: __name((event) => this.onNavigatorTrackingEvent(event), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_ME,
          callback: __name((event) => this.onNavigatorTrackingEvent(event), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCH,
          callback: __name((event) => this.onNavigatorTrackingEvent(event), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_OFFICIAL,
          callback: __name((event) => this.onNavigatorTrackingEvent(event), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_MY_FAVOURITES,
          callback: __name((event) => this.onNavigatorTrackingEvent(event), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_MY_FRIENDS_ROOMS,
          callback: __name((event) => this.onNavigatorTrackingEvent(event), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_MY_HISTORY,
          callback: __name((event) => this.onNavigatorTrackingEvent(event), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_MY_ROOMS,
          callback: __name((event) => this.onNavigatorTrackingEvent(event), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_OFFICIALROOMS,
          callback: __name((event) => this.onNavigatorTrackingEvent(event), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_POPULAR_ROOMS,
          callback: __name((event) => this.onNavigatorTrackingEvent(event), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_ROOMS_WHERE_MY_FRIENDS_ARE,
          callback: __name((event) => this.onNavigatorTrackingEvent(event), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_ROOMS_WITH_HIGHEST_SCORE,
          callback: __name((event) => this.onNavigatorTrackingEvent(event), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_TAG_SEARCH,
          callback: __name((event) => this.onNavigatorTrackingEvent(event), "callback"),
        },
        {
          type: HabboNavigatorTrackingEvent.HABBO_NAVIGATOR_TRACKING_EVENT_SEARCHTYPE_TEXT_SEARCH,
          callback: __name((event) => this.onNavigatorTrackingEvent(event), "callback"),
        },
        {
          type: HabboRoomSettingsTrackingEvent.HABBO_ROOM_SETTINGS_TRACKING_EVENT_CLOSED,
          callback: __name((event) => this.onRoomSettingsTrackingEvent(event), "callback"),
        },
        {
          type: HabboRoomSettingsTrackingEvent.HABBO_ROOM_SETTINGS_TRACKING_EVENT_DEFAULT,
          callback: __name((event) => this.onRoomSettingsTrackingEvent(event), "callback"),
        },
        {
          type: HabboRoomSettingsTrackingEvent.HABBO_ROOM_SETTINGS_TRACKING_EVENT_ADVANCED,
          callback: __name((event) => this.onRoomSettingsTrackingEvent(event), "callback"),
        },
        {
          type: HabboRoomSettingsTrackingEvent.HABBO_ROOM_SETTINGS_TRACKING_EVENT_THUMBS,
          callback: __name((event) => this.onRoomSettingsTrackingEvent(event), "callback"),
        },
        { type: HabboToolbarEvent.ZOOM_TOGGLE, callback: __name((event) => this.onZoomToggle(event), "callback") },
      ]),
      new ComponentDependency(new IIDHabboCatalog(), null, false, [
        {
          type: CatalogPageOpenedEvent.CATALOG_PAGE_OPENED,
          callback: __name((event) => this.onCatalogPageOpened(event), "callback"),
        },
        {
          type: HabboCatalogTrackingEvent.HABBO_CATALOG_TRACKING_EVENT_OPEN,
          callback: __name((event) => this.onCatalogTrackingEvent(event), "callback"),
        },
        {
          type: HabboCatalogTrackingEvent.HABBO_CATALOG_TRACKING_EVENT_CLOSE,
          callback: __name((event) => this.onCatalogTrackingEvent(event), "callback"),
        },
        {
          type: CatalogFurniPurchaseEvent.CATALOG_FURNI_PURCHASE,
          callback: __name((event) => this.onCatalogTrackingEvent(event), "callback"),
        },
      ]),
      new ComponentDependency(new IIDHabboInventory(), null, false, [
        {
          type: HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_CLOSED,
          callback: __name((event) => this.onInventoryTrackingEvent(event), "callback"),
        },
        {
          type: HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_FURNI,
          callback: __name((event) => this.onInventoryTrackingEvent(event), "callback"),
        },
        {
          type: HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_POSTERS,
          callback: __name((event) => this.onInventoryTrackingEvent(event), "callback"),
        },
        {
          type: HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_BADGES,
          callback: __name((event) => this.onInventoryTrackingEvent(event), "callback"),
        },
        {
          type: HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_ACHIEVEMENTS,
          callback: __name((event) => this.onInventoryTrackingEvent(event), "callback"),
        },
        {
          type: HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_TRADING,
          callback: __name((event) => this.onInventoryTrackingEvent(event), "callback"),
        },
      ]),
      new ComponentDependency(new IIDHabboFriendList(), null, false, [
        {
          type: HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_CLOSED,
          callback: __name((event) => this.onFriendlistTrackingEvent(event), "callback"),
        },
        {
          type: HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_FRIENDS,
          callback: __name((event) => this.onFriendlistTrackingEvent(event), "callback"),
        },
        {
          type: HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_SEARCH,
          callback: __name((event) => this.onFriendlistTrackingEvent(event), "callback"),
        },
        {
          type: HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_REQUEST,
          callback: __name((event) => this.onFriendlistTrackingEvent(event), "callback"),
        },
        {
          type: HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_MINIMIZED,
          callback: __name((event) => this.onFriendlistTrackingEvent(event), "callback"),
        },
      ]),
      new ComponentDependency(new IIDHabboHelp(), null, false, [
        {
          type: HabboHelpTrackingEvent.HABBO_HELP_TRACKING_EVENT_CLOSED,
          callback: __name((event) => this.onHelpTrackingEvent(event), "callback"),
        },
        {
          type: HabboHelpTrackingEvent.HABBO_HELP_TRACKING_EVENT_DEFAULT,
          callback: __name((event) => this.onHelpTrackingEvent(event), "callback"),
        },
      ]),
      new ComponentDependency(
        new IIDRoomEngine(),
        (roomEngine) => {
          this._roomEngine = roomEngine;
        },
        false,
        [
          {
            type: RoomObjectRoomAdEvent.ROOM_AD_FURNI_CLICK,
            callback: __name((event) => this.onRoomAdClick(event), "callback"),
          },
          { type: RoomEngineEvent.ROOM_INITIALIZED, callback: __name((event) => this.onRoomAction(event), "callback") },
          { type: RoomEngineEvent.ROOM_DISPOSED, callback: __name((event) => this.onRoomAction(event), "callback") },
        ],
      ),
      new ComponentDependency(new IIDHabboAdManager(), null, false, [
        { type: AdEvent.ROOM_AD_SHOW, callback: __name((event) => this.onRoomAdLoad(event), "callback") },
      ]),
      new ComponentDependency(new IIDHabboToolbar(), null, false, [
        {
          type: HabboToolbarEvent.TOOLBAR_CLICK,
          callback: __name((toolbarEvent) => this.trackToolbarClick(toolbarEvent), "callback"),
        },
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
    this.addMessageEvent(new AuthenticationOKMessageEvent(this.onAuthOK.bind(this)));
    this.addMessageEvent(new RoomEntryInfoMessageEvent(this.onRoomEntryInfoMessage.bind(this)));
    this.addMessageEvent(new HabboAchievementNotificationMessageEvent(this.onAchievementNotification.bind(this)));
    this.addMessageEvent(new LatencyPingResponseMessageEvent(this.onLatencyPingResponse.bind(this)));
    let events = this.context.events;
    let connectionListener = __name((event) => {
      let connectionEvent = event;
      this.onConnectionEvent(connectionEvent);
      events.removeEventListener?.(connectionEvent.type, connectionListener);
    }, "connectionListener");
    let hotelViewListener = __name((event) => this.onHotelViewLoadEvent(event), "hotelViewListener");
    let eventListeners = [
      [HabboCommunicationEvent.INIT, connectionListener],
      [HabboCommunicationEvent.ESTABLISHED, connectionListener],
      [HabboCommunicationEvent.HANDSHAKING, connectionListener],
      [HabboCommunicationEvent.HANDSHAKED, connectionListener],
      [HabboCommunicationEvent.HANDSHAKE_FAIL, connectionListener],
      [HabboCommunicationEvent.AUTHENTICATED, connectionListener],
      [HabboHotelViewEvent.START_LOAD, hotelViewListener],
      [HabboHotelViewEvent.ERROR, hotelViewListener],
      [HabboHotelViewEvent.LOADED, hotelViewListener],
    ];
    for (let [eventType, listener] of eventListeners) events.addEventListener?.(eventType, listener);
    this.onHotelViewEvent = () => {
      for (let [eventType, listener] of eventListeners) events.removeEventListener?.(eventType, listener);
    };
  }
  dispose() {
    if (!this.disposed) {
      if (HabboTracking._instance === this) {
        HabboTracking._instance = null;
      }
      this.onHotelViewEvent?.();
      this.onHotelViewEvent = void 0;
      this.removeUpdateReceiver(this);
      if (this._messageEvents != null && this._communication != null)
        for (let messageEvent of this._messageEvents)
          this._communication.removeHabboConnectionMessageEvent(messageEvent);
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
  legacyTrackGoogle(category, action, parameters = null) {
    try {
      if (ExternalInterface.available) {
        ExternalInterface.call("FlashExternalInterface.legacyTrack", category, action, parameters ?? []);
      }
    } catch {}
  }
  trackGoogle(category, action, value = -1) {
    try {
      if (ExternalInterface.available) {
        ExternalInterface.call("FlashExternalInterface.track", category, action, value);
      }
    } catch {}
  }
  trackEventLog(category, type, action, extraString = "", extraInt = 0) {
    if (this._communication?.connection != null && this._communication.connection.connected) {
      this._communication.connection.send(new EventLogMessageComposer(category, type, action, extraString, extraInt));
    }
  }
  trackEventLogOncePerSession(category, type, action, extraString = "", extraInt = 0) {
    let eventKey = `${category}${type}${action}`;
    if (!this.onceTrackedEvents.includes(eventKey)) {
      this.trackEventLog(category, type, action, extraString, extraInt);
      this.onceTrackedEvents.push(eventKey);
    }
  }
  trackTalentTrackOpen(talentTrack, source) {
    this.trackEventLog("Talent", talentTrack, "talent.open", source);
  }
  logError(message) {
    try {
      if (ExternalInterface.available) {
        ExternalInterface.call("FlashExternalInterface.logError", message);
      }
    } catch {}
  }
  chatLagDetected(timer) {
    this._lagWarningLogger?.chatLagDetected(timer);
  }
  update(averageUpdateInterval) {
    let timer = getTimer();
    if (this._currentTime > -1 && timer < this._currentTime) {
      this._invalidTimeCount++;
      ErrorReportStorage.addDebugData("Invalid time counter", `Invalid times: ${this._invalidTimeCount}`);
    }
    if (this._currentTime > -1 && timer - this._currentTime > 15 * 1e3) {
      this._timeLeapCount++;
      ErrorReportStorage.addDebugData("Time leap counter", `Time leaps: ${this._timeLeapCount}`);
    }
    this._currentTime = timer;
    this._performanceTracker?.update(averageUpdateInterval, this._currentTime);
    this._latencyTracker?.update(averageUpdateInterval, this._currentTime);
    this._framerateTracker?.trackUpdate(averageUpdateInterval, this._currentTime);
    this._lagWarningLogger?.update(this._currentTime);
  }
  get latencyPingMs() {
    return this._latencyTracker?.latestLatency ?? -1;
  }
  get communication() {
    return this._communication;
  }
  send(messageComposer) {
    if (this._communication?.connection != null && this._communication.connection.connected) {
      this._communication.connection.send(messageComposer);
    }
  }
  trackLoginStep(step, data = null) {
    if (this.getBoolean("processlog.enabled"))
      try {
        if (ExternalInterface.available) {
          if (data != null) {
            ExternalInterface.call("FlashExternalInterface.logLoginStep", step, data);
          } else {
            ExternalInterface.call("FlashExternalInterface.logLoginStep", step);
          }
        }
      } catch {}
  }
  addMessageEvent(messageEvent) {
    if (!(this._communication == null || this._messageEvents == null)) {
      this._messageEvents.push(this._communication.addHabboConnectionMessageEvent(messageEvent));
    }
  }
  get _errorDataFlags() {
    return (this._errorDataFlagValues ??= new Array(HabboTracking.ERROR_DATA_FLAG_COUNT).fill(0));
  }
  setErrorContextFlag(value, index) {
    this._errorDataFlags[index] = value;
  }
  loadConversionTrackingFrame() {
    try {
      if (ExternalInterface.available) {
        ExternalInterface.call("FlashExternalInterface.loadConversionTrackingFrame");
      }
    } catch {}
  }
  storeErrorDetails(errorEvent) {
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_IS_FATAL, errorEvent.critical.toString());
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_CLIENT_CRASH_TIME, Date.now().toString());
    let contextString = "";
    for (let flag of this._errorDataFlags) contextString += String(flag);
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_CONTEXT, contextString);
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
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_PARAM_KEY_DESCRIPTION, errorEvent.message);
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_PARAM_KEY_CATEGORY, String(errorEvent.category));
    if (errorEvent.error != null) {
      let chainedStackTrace = Exception.getChainedStackTrace(errorEvent.error);
      if (chainedStackTrace != null) {
        ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_PARAM_KEY_DATA, chainedStackTrace);
      }
    }
    this._communication?.setMessageQueueErrorDebugData();
    ErrorReportStorage.addDebugData(
      "Flash memory usage",
      `Memory usage: ${Math.round(System.totalMemory / (1024 * 1024))} MB`,
    );
  }
  getAliasFromAdTechUrl(url) {
    let match = url.match(/;alias=([^;]+)/);
    return match != null && match.length > 1 ? match[1] : "unknown";
  }
  onHotelViewLoadEvent(event) {
    switch (event.type) {
      case HabboHotelViewEvent.START_LOAD:
        this.trackLoginStep(HabboLoginTrackingStep.HOTELVIEW_LOAD_START);
        break;
      case HabboHotelViewEvent.LOADED:
        this.trackLoginStep(HabboLoginTrackingStep.HOTELVIEW_LOAD_OK);
        break;
      case HabboHotelViewEvent.ERROR:
        ErrorReportStorage.addLog("asset_load_failed");
        this.trackLoginStep(HabboLoginTrackingStep.HOTELVIEW_LOAD_FAILED);
        break;
    }
  }
  onConnectionEvent(event) {
    switch (event.type) {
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
        ErrorReportStorage.addLog("handshake_failed");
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
  }
  onWindowTrackingEvent(event) {
    switch (event.type) {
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
  _onError = __name((errorEvent) => {
    this.storeErrorDetails(errorEvent);
    if (errorEvent.critical) {
      this._crashed = true;
    }
    this.logError(this.context.root.getLastErrorMessage());
  }, "_onError");
  onNavigatorTrackingEvent(event) {
    switch ((ErrorReportStorage.addBreadcrumb("Navigator"), event.type)) {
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
  onRoomSettingsTrackingEvent(event) {
    switch (event.type) {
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
  onInventoryTrackingEvent(event) {
    switch ((ErrorReportStorage.addBreadcrumb("Inventory"), event.type)) {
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
  onAchievementNotification(achievementNotificationMessageEvent) {
    let parser = ClassUtils.getParserAs(achievementNotificationMessageEvent, HabboAchievementNotificationMessageParser);
    if (parser == null) return;
    let badgeCode = parser.data?.badgeCode;
    if (badgeCode != null) {
      this.legacyTrackGoogle("achievement", "achievement", [badgeCode]);
    }
  }
  onCatalogPageOpened(catalogPageOpenedEvent) {
    this.legacyTrackGoogle("catalogue", "page", [catalogPageOpenedEvent.pageLocalization]);
  }
  onCatalogTrackingEvent(event) {
    switch (event.type) {
      case HabboCatalogTrackingEvent.HABBO_CATALOG_TRACKING_EVENT_OPEN:
        ErrorReportStorage.addBreadcrumb("Catalog", { open: true });
        this.setErrorContextFlag(1, 9);
        break;
      case HabboCatalogTrackingEvent.HABBO_CATALOG_TRACKING_EVENT_CLOSE:
        ErrorReportStorage.addBreadcrumb("Catalog", { open: false });
        this.setErrorContextFlag(0, 9);
        break;
      default:
        ErrorReportStorage.addBreadcrumb("Catalog");
    }
  }
  onFriendlistTrackingEvent(event) {
    switch ((ErrorReportStorage.addBreadcrumb("Friends"), event.type)) {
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
  onHelpTrackingEvent(event) {
    switch (
      (ErrorReportStorage.addBreadcrumb("Help", {
        open: event.type === HabboHelpTrackingEvent.HABBO_HELP_TRACKING_EVENT_DEFAULT,
      }),
      event.type)
    ) {
      case HabboHelpTrackingEvent.HABBO_HELP_TRACKING_EVENT_CLOSED:
        this.setErrorContextFlag(0, 10);
        break;
      case HabboHelpTrackingEvent.HABBO_HELP_TRACKING_EVENT_DEFAULT:
        this.setErrorContextFlag(1, 10);
        break;
    }
  }
  onAuthOK(messageEvent) {
    ErrorReportStorage.addBreadcrumb("Authenticated");
    this.legacyTrackGoogle("authentication", "authok");
  }
  onLatencyPingResponse(event) {
    this._latencyTracker?.onPingResponse(event);
  }
  onRoomEntryInfoMessage(event) {
    ErrorReportStorage.addBreadcrumb("EnterRoom", { firstVisit: !this._roomEnterTracked });
    if (!this._roomEnterTracked) {
      this.trackLoginStep(HabboLoginTrackingStep.ROOM_ENTER);
      this._roomEnterTracked = true;
    }
    let parser = ClassUtils.getParserAs(event, RoomEntryInfoMessageParser);
    if (parser != null) {
      ErrorReportStorage.setParameter(
        HabboErrorVariableEnum.ERROR_VARIABLE_LAST_VISITED_ROOM,
        String(parser.guestRoomId),
      );
      ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_IS_IN_ROOM, String(true));
      this.legacyTrackGoogle("navigator", "private", [parser.guestRoomId]);
    }
  }
  handleConfigurationComplete(event) {
    this._latencyTracker?.init();
  }
  onRoomAdLoad(adEvent) {
    this.legacyTrackGoogle("room_ad", "show", [this.getAliasFromAdTechUrl(adEvent.clickUrl)]);
  }
  onRoomAdClick(roomObjectRoomAdEvent) {
    this.legacyTrackGoogle("room_ad", "click", [this.getAliasFromAdTechUrl(roomObjectRoomAdEvent.clickUrl)]);
  }
  onRoomAction(roomEngineEvent) {
    if (roomEngineEvent.type === RoomEngineEvent.ROOM_INITIALIZED) {
      if (this._roomActionTimer == null) {
        this._trackedRoomId = roomEngineEvent.roomId;
        this._roomActionTimer = new Timer(60 * 1e3, 1);
        this._roomActionTimer.addEventListener?.(TimerEvent.TIMER, this.onRoomActionTimerEvent);
        this._roomActionTimer.start();
      }
    } else {
      if (roomEngineEvent.type === RoomEngineEvent.ROOM_DISPOSED && this._roomActionTimer != null) {
        this._roomActionTimer.removeEventListener?.(TimerEvent.TIMER, this.onRoomActionTimerEvent);
        this._roomActionTimer.stop();
        this._roomActionTimer = null;
        this._trackedRoomId = -1;
      }
    }
  }
  onRoomActionTimerEvent = __name((timerEvent) => {
    if (!this.disposed && !this._crashed && this._communication != null && this._framerateTracker != null) {
      let description = null;
      if (this._roomEngine != null) {
        let roomObjectCount = this._roomEngine.getRoomObjectCount(
          this._roomEngine.activeRoomId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
        );
        let objectCount =
          this._roomEngine.getRoomObjectCount(
            this._roomEngine.activeRoomId,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          ) +
          this._roomEngine.getRoomObjectCount(
            this._roomEngine.activeRoomId,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
          );
        description = `Avatars: ${roomObjectCount}, Objects: ${objectCount}`;
      }
      this.trackEventLog(
        "ClientPerformance",
        String(this._framerateTracker.frameRate),
        "fps",
        description ?? "",
        this._trackedRoomId,
      );
      this._roomActionReportCount++;
    }
  }, "onRoomActionTimerEvent");
  trackToolbarClick(toolbarEvent) {
    ErrorReportStorage.addBreadcrumb("Toolbar");
    this._toolbarClickTracker?.track(toolbarEvent.iconName);
  }
  onZoomToggle(toolbarEvent) {
    this._toolbarClickTracker?.track(toolbarEvent.type);
  }
};
