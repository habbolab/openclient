var RoomSessionManager = class RoomSessionManager extends Component {
  static {
    __name(this, "RoomSessionManager");
  }
  static SETUP_WITHOUT_COMMUNICATION = 2;
  static SETUP_WITHOUT_TRACKING = 3;
  static SETUP_WITHOUT_ROOM_ENGINE = 4;
  static GC_IMMINENCE = 0.26;
  static ROOM_VIEW_LOCATION_X = 2;
  static ROOM_VIEW_LOCATION_Y = 2;
  static VIEWER_CANVAS_WIDTH = 1024;
  static VIEWER_CANVAS_HEIGHT = 768;
  static VIEWER_CANVAS_ID = 1;
  static HARD_CODED_ROOM_ID = "hard_coded_room_id";
  _sessions = new HabboMap();
  _pendingSession = null;
  _sessionStarting = false;
  _viewerCanvasCreated = false;
  _roomViewerMode = null;
  _sessionAwaitingResources = null;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._handlers ??= [];
    this._roomEngineReady ??= false;
  }
  get roomViewerMode() {
    return (this.flags & HabboComponentFlags.ROOM_VIEWER_MODE) !== 0;
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communication) => {
          this._communication = communication;
        },
        (this.flags & RoomSessionManager.SETUP_WITHOUT_COMMUNICATION) === 0,
      ),
      new ComponentDependency(
        new IIDHabboTracking(),
        (habboTracking) => {
          this._habboTracking = habboTracking;
        },
        (this.flags & RoomSessionManager.SETUP_WITHOUT_TRACKING) === 0,
      ),
      new ComponentDependency(
        new IIDHabboFreeFlowChat(),
        (freeFlowChat) => {
          this._freeFlowChat = freeFlowChat;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboConfigurationManager(), null, false),
      new ComponentDependency(
        new IIDRoomEngine(),
        (roomEngine) => {
          this._roomEngine = roomEngine;
          if (this._roomEngine?.isInitialized === true) {
            this._roomEngineReady = true;
            this.executePendingSessionRequest();
          }
        },
        (this.flags & RoomSessionManager.SETUP_WITHOUT_ROOM_ENGINE) === 0,
        [
          {
            type: RoomEngineEvent.ROOM_ENGINE_INITIALIZED,
            callback: __name((event) => this.onRoomEngineInitialized(event), "callback"),
          },
        ],
      ),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (avatarRenderer) => {
          this._avatarRenderer = avatarRenderer;
        },
        false,
      ),
    ]);
  }
  get initialized() {
    return this.allRequiredDependenciesInjected && this._roomEngineReady;
  }
  get sessionStarting() {
    return this._sessionStarting;
  }
  initComponent() {
    if (this._roomEngine?.isInitialized === true) {
      this._roomEngineReady = true;
    }
    this.createHandlers();
    if (this.roomViewerMode && this._communication != null) {
      this._communication.addHabboConnectionMessageEvent(
        new RoomVisualizationSettingsEvent((event) => this.onRoomVisualizationSettings(event)),
      );
    }
    this.executePendingSessionRequest();
  }
  dispose() {
    if (!this.disposed) {
      for (; this._sessions.length > 0;) {
        let key = this._sessions.getKey(0);
        (key == null ? null : this._sessions.remove(key))?.dispose();
      }
      this._sessions.dispose();
      for (let handler of this._handlers) handler.dispose();
      this._handlers = [];
      this._pendingSession = null;
      this._roomViewerMode = null;
      this._sessionAwaitingResources = null;
      this._communication = null;
      this._habboTracking = null;
      this._roomEngine = null;
      this._freeFlowChat = null;
      this._avatarRenderer = null;
      super.dispose();
    }
  }
  gotoRoom(roomId, password = "", roomResources = "", skipOpc = false) {
    let roomSession = new RoomSession();
    roomSession.roomId = roomId;
    roomSession.roomPassword = password;
    roomSession.roomResources = roomResources;
    roomSession.skipOpc = skipOpc;
    roomSession.habboTracking = this._habboTracking;
    return this.createSession(roomSession);
  }
  gotoRoomNetwork(roomId, homeRoomId) {
    let roomSession = new RoomSession();
    roomSession.roomId = 1;
    roomSession.roomPassword = "";
    roomSession.habboTracking = this._habboTracking;
    roomSession.openConnectionComposer = new RoomNetworkOpenConnectionMessageComposer(roomId, homeRoomId);
    return this.createSession(roomSession);
  }
  startSession(roomSession) {
    return roomSession.state === RoomSessionEvent.STARTED
      ? false
      : roomSession.isGameSession
        ? true
        : roomSession.start()
          ? ((this._sessionStarting = false),
            this.events.dispatchEvent?.(new RoomSessionEvent(RoomSessionEvent.STARTED, roomSession)),
            this.updateHandlers(roomSession),
            true)
          : (this.disposeSession(roomSession.roomId), (this._sessionStarting = false), false);
  }
  startGameSession() {
    let roomSession = new RoomSession();
    roomSession.roomId = 1;
    roomSession.habboTracking = this._habboTracking;
    roomSession.isGameSession = true;
    roomSession.connection = this._communication?.connection ?? null;
    this._sessions.add(this.getRoomIdentifier(roomSession.roomId), roomSession);
    this.events.dispatchEvent?.(new RoomSessionEvent(RoomSessionEvent.CREATED, roomSession));
  }
  disposeGameSession() {
    let value = this._sessions.getValue(this.getRoomIdentifier(1));
    if (value != null && value.isGameSession) {
      this.disposeSession(1, false);
    }
  }
  sessionUpdate(roomId, sessionState) {
    if (this.getSession(roomId) != null)
      switch (sessionState) {
        case RoomSessionHandler.SESSION_STATE_CONNECTED:
        case RoomSessionHandler.SESSION_STATE_READY:
          break;
        case RoomSessionHandler.SESSION_STATE_DISCONNECTED:
          this.disposeSession(roomId);
          break;
        default:
          break;
      }
  }
  sessionReinitialize(oldRoomId, newRoomId) {
    let roomSession = this._sessions.remove(this.getRoomIdentifier(oldRoomId)) ?? null;
    if (!(
      roomSession == null &&
      ((roomSession = new RoomSession()),
      (roomSession.roomId = oldRoomId),
      (roomSession.skipOpc = true),
      (roomSession.habboTracking = this._habboTracking),
      this.createSession(roomSession) && this.getSession(oldRoomId) !== roomSession)
    )) {
      roomSession.reset(newRoomId);
      this._sessions.remove(this.getRoomIdentifier(newRoomId));
      this._sessions.add(this.getRoomIdentifier(newRoomId), roomSession);
      this.updateHandlers(roomSession);
    }
  }
  getSession(roomId) {
    return this._sessions.getValue(this.getRoomIdentifier(roomId)) ?? null;
  }
  disposeSession(roomId, openLandingPage = true) {
    let roomSession = this._sessions.remove(this.getRoomIdentifier(roomId));
    if (roomSession != null) {
      if (this._pendingSession === roomSession) {
        this._pendingSession = null;
      }
      this.events.dispatchEvent?.(new RoomSessionEvent(RoomSessionEvent.ENDED, roomSession, openLandingPage));
      roomSession.dispose();
      this._roomEngine?.purgeRoomContent();
      System.pauseForGCIfCollectionImminent(RoomSessionManager.GC_IMMINENCE);
    }
  }
  onRoomEngineInitialized(roomEngineEvent) {
    this._roomEngineReady = true;
    this.executePendingSessionRequest();
  }
  createHandlers() {
    let connection = this._communication?.connection;
    if (connection != null) {
      this._handlers = [
        new RoomSessionHandler(connection, this),
        new RoomChatHandler(connection, this),
        new RoomUsersHandler(connection, this),
        new RoomPermissionsHandler(connection, this),
        new AvatarEffectsHandler(connection, this),
        new RoomDataHandler(connection, this),
        new PresentHandler(connection, this),
        new GenericErrorHandler(connection, this),
        new PollHandler(connection, this),
        new WordQuizHandler(connection, this),
        new RoomDimmerPresetsHandler(connection, this),
        new PetPackageHandler(connection, this),
      ];
    }
  }
  executePendingSessionRequest() {
    if (this.initialized && this._pendingSession != null) {
      let pendingSession = this._pendingSession;
      this._pendingSession = null;
      this.createSession(pendingSession);
    }
  }
  onRoomVisualizationSettings(roomVisualizationSettingsEvent) {
    if (this._viewerCanvasCreated || !this.roomViewerMode) return;
    this._viewerCanvasCreated = true;
    let session = this.getSession(0);
    if (session == null || this._roomEngine == null) return;
    let roomCanvas = this._roomEngine.createRoomCanvas(
      session.roomId,
      RoomSessionManager.VIEWER_CANVAS_ID,
      RoomSessionManager.VIEWER_CANVAS_WIDTH,
      RoomSessionManager.VIEWER_CANVAS_HEIGHT,
      64,
    );
    if (roomCanvas != null) {
      this.context.displayObjectContainer_?.addChild(roomCanvas);
      this.context.displayObjectContainer_?.addEventListener?.(FlashEvent.RESIZE, this.onResize);
      this._roomEngine.setRoomCanvasMask(session.roomId, RoomSessionManager.VIEWER_CANVAS_ID, true);
      this._roomEngine
        .getRoomCanvasGeometry(session.roomId, RoomSessionManager.VIEWER_CANVAS_ID)
        ?.adjustLocation?.(
          new Vector3d(RoomSessionManager.ROOM_VIEW_LOCATION_X, RoomSessionManager.ROOM_VIEW_LOCATION_Y, 0),
          30,
        );
      this._roomEngine.setRoomCanvasScreenOffset(
        session.roomId,
        RoomSessionManager.VIEWER_CANVAS_ID,
        new FlashPoint(0, -400),
      );
    }
    let displayObject = this._freeFlowChat?.displayObject;
    if (displayObject != null) {
      this.context.displayObjectContainer_?.addChild(displayObject);
    }
  }
  onResize(event) {
    if (!this.roomViewerMode) return;
    let session = this.getSession(0);
    if (session != null) {
      this._roomEngine?.modifyRoomCanvas(
        session.roomId,
        RoomSessionManager.VIEWER_CANVAS_ID,
        this.context.displayObjectContainer_?.width ?? 0,
        this.context.displayObjectContainer_?.height ?? 0,
      );
    }
  }
  createSession(roomSession) {
    if (!this.initialized) {
      this._pendingSession = roomSession;
      return false;
    }
    let roomIdentifier = this.getRoomIdentifier(roomSession.roomId);
    this._sessionStarting = true;
    let value = this._sessions.getValue(roomIdentifier);
    if (value != null && value !== roomSession) {
      this.disposeSession(roomSession.roomId, false);
    }
    roomSession.connection = this._communication?.connection ?? null;
    if (value !== roomSession) {
      this._sessions.add(roomIdentifier, roomSession);
    }
    this.events.dispatchEvent?.(new RoomSessionEvent(RoomSessionEvent.CREATED, roomSession));
    if (this.roomViewerMode) {
      this._roomEngine?.events.addEventListener?.("RCLE_SUCCESS", this.onRoomContentLoaded);
      this._roomViewerMode = [];
      this._sessionAwaitingResources = roomSession;
      if (this._roomViewerMode.length === 0) {
        this.startSession(roomSession);
      }
    }
    return true;
  }
  onRoomContentLoaded(event) {
    if (this._roomViewerMode == null || this._roomViewerMode.length === 0) return;
    let index = event.contentType == null ? -1 : this._roomViewerMode.indexOf(event.contentType);
    if (index !== -1) {
      this._roomViewerMode.splice(index, 1);
    }
    if (this._roomViewerMode.length === 0 && this._sessionAwaitingResources != null) {
      this.startSession(this._sessionAwaitingResources);
    }
  }
  updateHandlers(roomSession) {
    for (let handler of this._handlers) handler._sessionRoomId = roomSession.roomId;
  }
  getRoomIdentifier(roomId) {
    return RoomSessionManager.HARD_CODED_ROOM_ID;
  }
};
