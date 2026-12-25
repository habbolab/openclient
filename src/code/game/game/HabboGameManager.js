var HabboGameManager = class extends Component {
  static {
    __name(this, "HabboGameManager");
  }
  _communication = null;
  _windowManager = null;
  _localization = null;
  _sessionDataManager = null;
  _roomSessionManager = null;
  _toolbar = null;
  _avatarManager = null;
  _catalog = null;
  _roomEngine = null;
  _habboHelp = null;
  _inventory = null;
  _navigator = null;
  _landingView = null;
  _snowWarEngine;
  _incomingMessages = null;
  _gameCenterEnabled = false;
  _gameCenterEnabledForStaff = false;
  _isHotelClosed = false;
  _activeGame = -1;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this.queueInterface(new IIDHabboWindowManager(), this.onWindowManagerReady);
    this.queueInterface(new IIDHabboCommunicationManager(), this.onHabboCommunicationReady);
    this.queueInterface(new IIDHabboConfigurationManager(), this.onConfigurationReady);
    this.queueInterface(new IIDHabboLocalizationManager(), this.onLocalizationManagerReady);
    this.queueInterface(new IIDSessionDataManager(), this.onSessionDataManagerReady);
    this.queueInterface(new IIDHabboRoomSessionManager(), this.onRoomSessionManagerReady);
    this.queueInterface(new IIDAvatarRenderManager(), this.onAvatarRenderedReady);
    this.queueInterface(new IIDHabboToolbar(), this.onToolbarReady);
    this.queueInterface(new IIDHabboCatalog(), this.onCatalogReady);
    this.queueInterface(new IIDHabboLandingView(), this.onLandingViewReady);
    this.queueInterface(new IIDRoomEngine(), this.onRoomEngineReady);
    this.queueInterface(new IIDHabboHelp(), this.onHabboHelpReady);
    this.queueInterface(new IIDHabboInventory(), this.onHabboInventory);
    this.queueInterface(new IIDHabboNavigator(), this.onHabboNavigator);
    this._snowWarEngine = new SnowWarEngine(this, context, 0, assetLibraryCollection);
  }
  dispose() {
    if (!this.disposed) {
      if (this._communication != null) {
        this._communication.release(new IIDHabboCommunicationManager());
        this._communication = null;
      }
      if (this._windowManager != null) {
        this._windowManager.release(new IIDHabboWindowManager());
        this._windowManager = null;
      }
      if (this._localization != null) {
        this._localization.release(new IIDHabboLocalizationManager());
        this._localization = null;
      }
      if (this._sessionDataManager != null) {
        this._sessionDataManager.release(new IIDSessionDataManager());
        this._sessionDataManager = null;
      }
      if (this._habboHelp != null) {
        this._habboHelp.release(new IIDHabboHelp());
        this._habboHelp = null;
      }
      if (this._toolbar != null) {
        this._toolbar.events.removeEventListener?.(HabboToolbarEvent.TOOLBAR_CLICK, this.onToolbarClick);
        this._toolbar.release(new IIDHabboToolbar());
        this._toolbar = null;
      }
      if (this._avatarManager != null) {
        this._avatarManager.release(new IIDAvatarRenderManager());
        this._avatarManager = null;
      }
      if (this._catalog != null) {
        this._catalog.release(new IIDHabboCatalog());
        this._catalog = null;
      }
      this._incomingMessages?.dispose();
      this._incomingMessages = null;
      if (this._landingView != null) {
        this._landingView.release(new IIDHabboLandingView());
        this._landingView = null;
      }
      if (this._roomEngine != null) {
        this._roomEngine.release(new IIDRoomEngine());
        this._roomEngine = null;
      }
      if (this._inventory != null) {
        this._inventory.release(new IIDHabboInventory());
        this._inventory = null;
      }
      if (this._navigator != null) {
        this._navigator.release(new IIDHabboNavigator());
        this._navigator = null;
      }
      this._snowWarEngine?.dispose();
      this._snowWarEngine = null;
      this._activeGame = -1;
      super.dispose();
    }
  }
  get windowManager() {
    return this._windowManager;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  get communication() {
    return this._communication;
  }
  get localization() {
    return this._localization;
  }
  get avatarManager() {
    return this._avatarManager;
  }
  get roomEngine() {
    return this._roomEngine;
  }
  get inventory() {
    return this._inventory;
  }
  get navigator() {
    return this._navigator;
  }
  get gameCenterEnabled() {
    return (
      this._gameCenterEnabled ||
      (this._gameCenterEnabledForStaff && this._sessionDataManager?.hasSecurity(SecurityLevelEnum.EMPLOYEE) === true)
    );
  }
  get isHotelClosed() {
    return this._isHotelClosed;
  }
  set hotelClosed(isHotelClosed) {
    this._isHotelClosed = isHotelClosed;
  }
  initGameDirectoryConnection() {
    this.send(new Game2CheckGameDirectoryStatusMessageComposer());
  }
  startSnowWarGame(unknownArgument) {
    this.initGameDirectoryConnection();
    this.send(new Game2StartSnowWarMessageComposer(unknownArgument));
  }
  startQuickSnowWarGame(teamCount = 2, gameMode = snowStormModeFromTeamCount(teamCount)) {
    this.send(new Game2QuickJoinGameMessageComposer(teamCount, gameMode));
  }
  onSnowWarArenaSessionEnded() {
    if (this._snowWarEngine?.isGameStarting !== true) {
      this._snowWarEngine?.resetSession();
      this._landingView?.activate();
    }
  }
  forceFullStatusRequest() {
    this._snowWarEngine?.forceFullStatusRequest();
  }
  handleClickOnTile(roomObjectTileMouseEvent) {
    this._snowWarEngine?.handleClickOnTile(roomObjectTileMouseEvent);
  }
  handleClickOnHuman(gameObjectId, altKey, shiftKey) {
    this._snowWarEngine?.handleClickOnHuman(gameObjectId, altKey, shiftKey);
  }
  handleMouseOverOnHuman(gameObjectId, altKey, shiftKey) {
    this._snowWarEngine?.handleMouseOverOnHuman(gameObjectId, altKey, shiftKey);
  }
  send(messageComposer) {
    this._communication?.connection?.send(messageComposer);
  }
  onWindowManagerReady = __name((identifier = null, windowManager = null) => {
    this._windowManager = windowManager;
    if (this._windowManager != null) {
      SnowWarWindowUtils.init(this.assets, this._windowManager);
    }
  }, "onWindowManagerReady");
  onHabboCommunicationReady = __name((identifier = null, communication = null) => {
    this._communication = communication;
    if (this._communication != null) {
      this._incomingMessages = new GameIncomingMessages(this);
    }
  }, "onHabboCommunicationReady");
  onConfigurationReady = __name((identifier = null, configuration = null) => {
    this._gameCenterEnabled = this.getBoolean("game.center.enabled");
    this._gameCenterEnabledForStaff = this.getBoolean("game.center.enabled.forStaff");
  }, "onConfigurationReady");
  onLocalizationManagerReady = __name((identifier = null, localization = null) => {
    this._localization = localization;
  }, "onLocalizationManagerReady");
  onSessionDataManagerReady = __name((identifier = null, sessionDataManager = null) => {
    this._sessionDataManager = sessionDataManager;
  }, "onSessionDataManagerReady");
  onRoomSessionManagerReady = __name((identifier = null, roomSessionManager = null) => {
    this._roomSessionManager = roomSessionManager;
  }, "onRoomSessionManagerReady");
  onAvatarRenderedReady = __name((identifier = null, avatarManager = null) => {
    this._avatarManager = avatarManager;
  }, "onAvatarRenderedReady");
  onToolbarReady = __name((identifier = null, toolbar = null) => {
    this._toolbar = toolbar;
    this._toolbar?.events.addEventListener?.(HabboToolbarEvent.TOOLBAR_CLICK, this.onToolbarClick);
  }, "onToolbarReady");
  onCatalogReady = __name((identifier = null, catalog = null) => {
    this._catalog = catalog;
  }, "onCatalogReady");
  onLandingViewReady = __name((identifier = null, landingView = null) => {
    if (!this.disposed) {
      this._landingView = landingView;
    }
  }, "onLandingViewReady");
  onRoomEngineReady = __name((identifier = null, roomEngine = null) => {
    this._roomEngine = roomEngine;
  }, "onRoomEngineReady");
  onHabboHelpReady = __name((identifier = null, habboHelp = null) => {
    if (!this.disposed) {
      this._habboHelp = habboHelp;
    }
  }, "onHabboHelpReady");
  onHabboInventory = __name((identifier = null, inventory = null) => {
    if (!this.disposed) {
      this._inventory = inventory;
    }
  }, "onHabboInventory");
  onHabboNavigator = __name((identifier = null, navigator = null) => {
    if (!this.disposed) {
      this._navigator = navigator;
    }
  }, "onHabboNavigator");
  onToolbarClick = __name((event) => {
    switch (event.iconId) {
      case HabboToolbarIconEnum.GAMES:
        this.initGameDirectoryConnection();
        this.send(new GetSnowWarGameTokensOfferComposer());
        break;
      case HabboToolbarIconEnum.RECEPTION:
        break;
    }
  }, "onToolbarClick");
};
