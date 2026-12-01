var WiredLinkController = class WiredLinkController extends Component {
  static {
    __name(this, "WiredLinkController");
  }
  static SAVE = 1;
  static CREATE = 2;
  static RENAME = 3;
  static DELETE = 4;
  static CONNECTIONS = 5;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
    this._view ??= null;
    this._roomId ??= 0;
    this._furniId ??= 0;
    this._selectedNetworkId ??= "0";
    this._savedNetworkId ??= "0";
    this._pendingConnectionsNetworkId ??= "0";
    this._receiveLocal ??= false;
    this._previewerDisposed ??= false;
    this._networks ??= [];
    this._messageEvents ??= null;
  }
  initComponent() {
    this._view = null;
    this._roomId = this._furniId = 0;
    this._selectedNetworkId = this._savedNetworkId = this._pendingConnectionsNetworkId = "0";
    this._receiveLocal = this._previewerDisposed = false;
    this._networks = [];
    this._messageEvents = [
      new WiredLinkOpenMessageEvent((e) => this.onOpen(e)),
      new WiredLinkConfigurationMessageEvent((e) => this.onConfiguration(e)),
      new WiredLinkOperationResultMessageEvent((e) => this.onResult(e)),
      new WiredLinkConnectionsMessageEvent((e) => this.onConnections(e)),
      new WiredLinkConfigurationInvalidatedMessageEvent((e) => this.onInvalidated(e)),
    ];
    for (let e of this._messageEvents) this._communication.addHabboConnectionMessageEvent(e);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (e) => {
          this._communication = e;
        },
        true,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (e) => {
        this._sessionData = e;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localization = e;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (e) => {
          this._roomEngine = e;
        },
        false,
        [
          { type: RoomEngineEvent.ROOM_DISPOSED, callback: __name((e) => this.onRoomDisposed(e), "callback") },
          { type: RoomEngineObjectEvent.REMOVED, callback: __name((e) => this.onObjectChanged(e), "callback") },
          { type: RoomEngineObjectEvent.UPDATED, callback: __name((e) => this.onObjectChanged(e), "callback") },
        ],
      ),
      new ComponentDependency(new IIDHabboRoomSessionManager(), null, false, [
        { type: RoomSessionEvent.STARTED, callback: __name((e) => this.onRoomStarted(e), "callback") },
      ]),
    ]);
  }
  ownsTarget(e, t) {
    if (this._roomEngine == null || e !== this._roomEngine.activeRoomId) return false;
    let r = this._roomEngine.getRoomObject(e, t, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    return (
      r != null &&
      r.getModel() != null &&
      r.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID) === this._sessionData.userId
    );
  }
  matchesTarget(e, t) {
    return this._furniId !== 0 && e === this._roomId && t === this._furniId && this.ownsTarget(e, t);
  }
  onOpen(e) {
    let t = e.getParser().furniId;
    if (this.ownsTarget(this._roomEngine.activeRoomId, t)) {
      this.send(new WiredLinkGetConfigurationMessageComposer(t));
    }
  }
  onConfiguration(e) {
    let t = e.getParser();
    if (this.ownsTarget(t.roomId, t.furniId)) {
      this._roomId = t.roomId;
      this._furniId = t.furniId;
      this._pendingConnectionsNetworkId = "0";
      this._selectedNetworkId = t.selectedNetworkId;
      this._savedNetworkId = this._selectedNetworkId;
      this._receiveLocal = t.receiveLocal;
      this._networks = t.networks.concat();
      if (this._view == null) {
        this._view = new WiredLinkView(this, this._windowManager);
      }
      this._view.showConfiguration();
    }
  }
  onResult(e) {
    let t = e.getParser();
    if (this.matchesTarget(t.roomId, t.furniId)) {
      if (t.resultCode !== 0) {
        this._view.operationFailed(t.resultCode, t.operation);
        return;
      }
      if (t.hasConfiguration) {
        this._selectedNetworkId = t.selectedNetworkId;
      }
      if (this._savedNetworkId === t.removedNetworkId) {
        this._savedNetworkId = "0";
      }
      this.removeNetwork(t.removedNetworkId);
      for (let r of t.networks) {
        let a = this.networkIndex(r.id);
        if (a < 0) {
          this._networks.push(r);
        } else {
          this._networks[a] = r;
        }
      }
      this._view.operationSucceeded(t.operation, t.removedNetworkId, t.networks);
    }
  }
  onConnections(e) {
    let t = e.getParser();
    if (!(!this.matchesTarget(t.roomId, t.furniId) || t.networkId !== this._pendingConnectionsNetworkId)) {
      this._pendingConnectionsNetworkId = "0";
      this._view.showConnections(t.networkId, t.connections);
    }
  }
  onInvalidated(e) {
    let t = e.getParser();
    if (this.matchesTarget(t.roomId, t.furniId)) {
      this.removeNetwork(t.deletedNetworkId);
      if (this._selectedNetworkId === t.deletedNetworkId) {
        this._selectedNetworkId = "0";
      }
      if (this._savedNetworkId === t.deletedNetworkId) {
        this._savedNetworkId = "0";
      }
      this._view.networkDeleted(t.deletedNetworkId);
    }
  }
  canEdit() {
    return this.ownsTarget(this._roomId, this._furniId) ? true : (this.invalidate(), false);
  }
  save(e, t) {
    if (((t = !!t), !!this.canEdit())) {
      if (!this.canConnect(e)) {
        this._view.operationFailed(5, WiredLinkController.SAVE);
        return;
      }
      ((this._savedNetworkId = e),
        (this._receiveLocal = t),
        this.send(new WiredLinkSaveConfigurationMessageComposer(this._furniId, e, t)));
    }
  }
  setReceiveLocal(e) {
    e = !!e;
    this.save(this._savedNetworkId, e);
    if (e && this._savedNetworkId === "0" && this._furniId !== 0) {
      this._view.showReceiveLocalInfo();
    }
  }
  validName(e, t) {
    return e.length <= 255 && /\S/.test(e) ? true : (this._view.operationFailed(3, t), false);
  }
  createNetwork(e) {
    if (this.validName(e, WiredLinkController.CREATE) && this.canEdit()) {
      this.send(new WiredLinkCreateNetworkMessageComposer(this._furniId, e));
    }
  }
  renameNetwork(e, t) {
    if (this.getNetwork(e) != null && this.validName(t, WiredLinkController.RENAME) && this.canEdit()) {
      this.send(new WiredLinkRenameNetworkMessageComposer(this._furniId, e, t));
    }
  }
  deleteNetwork(e) {
    if (this.getNetwork(e) != null && this.canEdit()) {
      this.send(new WiredLinkDeleteNetworkMessageComposer(this._furniId, e));
    }
  }
  getConnections(e) {
    if (this.getNetwork(e) != null && this.canEdit()) {
      this._pendingConnectionsNetworkId = e;
      this._view.showConnectionsLoading(e, this.getNetwork(e).name);
      this.send(new WiredLinkGetConnectionsMessageComposer(this._furniId, e));
    }
  }
  canConnect(e) {
    if (e === "0") return true;
    let t = this.getNetwork(e);
    return t != null && (!t.linkedInCurrentRoom || e === this._selectedNetworkId);
  }
  getNetwork(e) {
    let t = this.networkIndex(e);
    return t < 0 ? null : this._networks[t];
  }
  networkIndex(e) {
    for (let t = 0; t < this._networks.length; t++) if (this._networks[t].id === e) return t;
    return -1;
  }
  removeNetwork(e) {
    let t = this.networkIndex(e);
    if (t >= 0) {
      this._networks.splice(t, 1);
    }
  }
  visitRoom(e) {
    this.context.createLinkEvent(`navigator/goto/${e | 0}`);
  }
  send(e) {
    this._communication.connection.send(e);
  }
  onRoomDisposed(e) {
    if (e.roomId === this._roomId) {
      this.invalidate();
    }
  }
  onRoomStarted(e) {
    this.invalidate();
  }
  onObjectChanged(e) {
    if (
      e.roomId === this._roomId &&
      e.objectId === this._furniId &&
      e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE &&
      (e.type === RoomEngineObjectEvent.REMOVED || !this.ownsTarget(this._roomId, this._furniId))
    ) {
      this.invalidate();
    }
  }
  invalidate() {
    this._roomId = this._furniId = 0;
    this._pendingConnectionsNetworkId = "0";
    this._networks.length = 0;
    this._selectedNetworkId = this._savedNetworkId = "0";
    this._receiveLocal = false;
    if (this._view != null) {
      this._view.hide();
    }
  }
  get networks() {
    return this._networks;
  }
  get selectedNetworkId() {
    return this._selectedNetworkId;
  }
  get receiveLocal() {
    return this._receiveLocal;
  }
  get localizationManager() {
    return this._localization;
  }
  dispose() {
    if (!this._previewerDisposed) {
      this._previewerDisposed = true;
      for (let e of this._messageEvents ?? []) this._communication.removeHabboConnectionMessageEvent(e);
      this._messageEvents = null;
      if (this._view != null) {
        this._view.dispose();
      }
      this._view = null;
      this._networks = null;
      this._communication = this._localization = this._sessionData = this._windowManager = this._roomEngine = null;
      super.dispose();
    }
  }
};
