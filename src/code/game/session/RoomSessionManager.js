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
  _handlers = [];
  _roomEngineReady = false;
  _sessions = new HabboMap();
  _pendingSession = null;
  _sessionStarting = false;
  _viewerCanvasCreated = false;
  _roomViewerMode;
  _pendingResources = null;
  _sessionAwaitingResources = null;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
    this._roomViewerMode = (t & HabboComponentFlags.ROOM_VIEWER_MODE) !== 0;
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (e) => {
          this._communication = e;
        },
        (this.flags & RoomSessionManager.SETUP_WITHOUT_COMMUNICATION) === 0,
      ),
      new ComponentDependency(
        new IIDHabboTracking(),
        (e) => {
          this._habboTracking = e;
        },
        (this.flags & RoomSessionManager.SETUP_WITHOUT_TRACKING) === 0,
      ),
      new ComponentDependency(
        new IIDHabboFreeFlowChat(),
        (e) => {
          this._freeFlowChat = e;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboConfigurationManager(), null, false),
      new ComponentDependency(
        new IIDRoomEngine(),
        (e) => {
          this._roomEngine = e;
          if (this._roomEngine?.isInitialized === true) {
            this._roomEngineReady = true;
            this.executePendingSessionRequest();
          }
        },
        (this.flags & RoomSessionManager.SETUP_WITHOUT_ROOM_ENGINE) === 0,
        [
          {
            type: RoomEngineEvent.ROOM_ENGINE_INITIALIZED,
            callback: __name((e) => this.onRoomEngineInitialized(e), "callback"),
          },
        ],
      ),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (e) => {
          this._avatarRenderer = e;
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
    if (this._roomViewerMode && this._communication != null) {
      this._communication.addHabboConnectionMessageEvent(
        new RoomVisualizationSettingsEvent((e) => this.onRoomVisualizationSettings(e)),
      );
    }
    this.executePendingSessionRequest();
  }
  dispose() {
    if (!this.disposed) {
      for (; this._sessions.length > 0;) {
        let e = this._sessions.getKey(0);
        (e == null ? null : this._sessions.remove(e))?.dispose();
      }
      this._sessions.dispose();
      for (let e of this._handlers) e.dispose();
      this._handlers = [];
      this._pendingSession = null;
      this._pendingResources = null;
      this._sessionAwaitingResources = null;
      this._communication = null;
      this._habboTracking = null;
      this._roomEngine = null;
      this._freeFlowChat = null;
      this._avatarRenderer = null;
      super.dispose();
    }
  }
  gotoRoom(e, t = "", r = "", a = false) {
    let s = new RoomSession();
    s.roomId = e;
    s.roomPassword = t;
    s.roomResources = r;
    s.skipOpc = a;
    s.habboTracking = this._habboTracking;
    return this.createSession(s);
  }
  gotoRoomNetwork(e, t) {
    let r = new RoomSession();
    r.roomId = 1;
    r.roomPassword = "";
    r.habboTracking = this._habboTracking;
    r.openConnectionComposer = new RoomNetworkOpenConnectionMessageComposer(e, t);
    return this.createSession(r);
  }
  startSession(e) {
    return e.state === RoomSessionEvent.STARTED
      ? false
      : e.isGameSession
        ? true
        : e.start()
          ? ((this._sessionStarting = false),
            this.events.dispatchEvent?.(new RoomSessionEvent(RoomSessionEvent.STARTED, e)),
            this.updateHandlers(e),
            true)
          : (this.disposeSession(e.roomId), (this._sessionStarting = false), false);
  }
  startGameSession() {
    let e = new RoomSession();
    e.roomId = 1;
    e.habboTracking = this._habboTracking;
    e.isGameSession = true;
    e.connection = this._communication?.connection ?? null;
    this._sessions.add(this.getRoomIdentifier(e.roomId), e);
    this.events.dispatchEvent?.(new RoomSessionEvent(RoomSessionEvent.CREATED, e));
  }
  disposeGameSession() {
    let e = this._sessions.getValue(this.getRoomIdentifier(1));
    if (e != null && e.isGameSession) {
      this.disposeSession(1, false);
    }
  }
  sessionUpdate(e, t) {
    if (this.getSession(e) != null)
      switch (t) {
        case RoomSessionHandler.SESSION_STATE_CONNECTED:
        case RoomSessionHandler.SESSION_STATE_READY:
          break;
        case RoomSessionHandler.SESSION_STATE_DISCONNECTED:
          this.disposeSession(e);
          break;
        default:
          break;
      }
  }
  sessionReinitialize(e, t) {
    let r = this._sessions.remove(this.getRoomIdentifier(e)) ?? null;
    if (r == null) {
      r = new RoomSession();
      r.roomId = e;
      r.skipOpc = true;
      r.habboTracking = this._habboTracking;
      this.createSession(r);
    }
    r.reset(t);
    this._sessions.remove(this.getRoomIdentifier(t));
    this._sessions.add(this.getRoomIdentifier(t), r);
    this.updateHandlers(r);
  }
  getSession(e) {
    return this._sessions.getValue(this.getRoomIdentifier(e)) ?? null;
  }
  disposeSession(e, t = true) {
    let r = this._sessions.remove(this.getRoomIdentifier(e));
    if (r != null) {
      this.events.dispatchEvent?.(new RoomSessionEvent(RoomSessionEvent.ENDED, r, t));
      r.dispose();
      this._roomEngine?.purgeRoomContent();
      System.pauseForGCIfCollectionImminent(RoomSessionManager.GC_IMMINENCE);
    }
  }
  onRoomEngineInitialized(e) {
    this._roomEngineReady = true;
    this.executePendingSessionRequest();
  }
  createHandlers() {
    let e = this._communication?.connection;
    if (e != null) {
      this._handlers.push(
        new RoomSessionHandler(e, this),
        new RoomChatHandler(e, this),
        new RoomUsersHandler(e, this),
        new RoomPermissionsHandler(e, this),
        new AvatarEffectsHandler(e, this),
        new RoomDataHandler(e, this),
        new PresentHandler(e, this),
        new GenericErrorHandler(e, this),
        new PollHandler(e, this),
        new WordQuizHandler(e, this),
        new RoomDimmerPresetsHandler(e, this),
        new PetPackageHandler(e, this),
      );
    }
  }
  executePendingSessionRequest() {
    if (this.initialized && this._pendingSession != null) {
      this.createSession(this._pendingSession);
      this._pendingSession = null;
    }
  }
  onRoomVisualizationSettings(e) {
    if (this._viewerCanvasCreated || !this._roomViewerMode) return;
    this._viewerCanvasCreated = true;
    let t = this.getSession(0);
    if (t == null || this._roomEngine == null) return;
    let r = this._roomEngine.createRoomCanvas(
      t.roomId,
      RoomSessionManager.VIEWER_CANVAS_ID,
      RoomSessionManager.VIEWER_CANVAS_WIDTH,
      RoomSessionManager.VIEWER_CANVAS_HEIGHT,
      64,
    );
    if (r != null) {
      this.context.displayObjectContainer_?.addChild(r);
      this.context.displayObjectContainer_?.addEventListener?.(FlashEvent.RESIZE, this.onResize);
      this._roomEngine.setRoomCanvasMask(t.roomId, RoomSessionManager.VIEWER_CANVAS_ID, true);
      this._roomEngine
        .getRoomCanvasGeometry(t.roomId, RoomSessionManager.VIEWER_CANVAS_ID)
        ?.adjustLocation?.(
          new Vector3d(RoomSessionManager.ROOM_VIEW_LOCATION_X, RoomSessionManager.ROOM_VIEW_LOCATION_Y, 0),
          30,
        );
      this._roomEngine.setRoomCanvasScreenOffset(
        t.roomId,
        RoomSessionManager.VIEWER_CANVAS_ID,
        new FlashPoint(0, -400),
      );
    }
    let a = this._freeFlowChat?.displayObject;
    if (a != null) {
      this.context.displayObjectContainer_?.addChild(a);
    }
  }
  onResize(e) {
    if (!this._roomViewerMode) return;
    let t = this.getSession(0);
    if (t != null) {
      this._roomEngine?.modifyRoomCanvas(
        t.roomId,
        RoomSessionManager.VIEWER_CANVAS_ID,
        this.context.displayObjectContainer_?.width ?? 0,
        this.context.displayObjectContainer_?.height ?? 0,
      );
    }
  }
  createSession(e) {
    if (!this.initialized) {
      this._pendingSession = e;
      return false;
    }
    let t = this.getRoomIdentifier(e.roomId);
    this._sessionStarting = true;
    if (this._sessions.getValue(t) != null) {
      this.disposeSession(e.roomId, false);
    }
    e.connection = this._communication?.connection ?? null;
    this._sessions.add(t, e);
    this.events.dispatchEvent?.(new RoomSessionEvent(RoomSessionEvent.CREATED, e));
    if (this._roomViewerMode) {
      this._roomEngine?.events.addEventListener?.("RCLE_SUCCESS", this.onRoomContentLoaded);
      this._pendingResources = [];
      this._sessionAwaitingResources = e;
      if (this._pendingResources.length === 0) {
        this.startSession(e);
      }
    }
    return true;
  }
  onRoomContentLoaded(e) {
    if (this._pendingResources == null || this._pendingResources.length === 0) return;
    let t = e.contentType == null ? -1 : this._pendingResources.indexOf(e.contentType);
    if (t !== -1) {
      this._pendingResources.splice(t, 1);
    }
    if (this._pendingResources.length === 0 && this._sessionAwaitingResources != null) {
      this.startSession(this._sessionAwaitingResources);
    }
  }
  updateHandlers(e) {
    for (let t of this._handlers) t._sessionRoomId = e.roomId;
  }
  getRoomIdentifier(e) {
    return RoomSessionManager.HARD_CODED_ROOM_ID;
  }
};
