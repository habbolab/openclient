var WiredLinkController = class WiredLinkController extends Component {
  static {
    __name(this, "WiredLinkController");
  }
  static SAVE = 1;
  static CREATE = 2;
  static RENAME = 3;
  static DELETE = 4;
  static CONNECTIONS = 5;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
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
      new WiredLinkOpenMessageEvent((event) => this.onOpen(event)),
      new WiredLinkConfigurationMessageEvent((event) => this.onConfiguration(event)),
      new WiredLinkOperationResultMessageEvent((event) => this.onResult(event)),
      new WiredLinkConnectionsMessageEvent((event) => this.onConnections(event)),
      new WiredLinkConfigurationInvalidatedMessageEvent((event) => this.onInvalidated(event)),
    ];
    for (let messageEvent of this._messageEvents) this._communication.addHabboConnectionMessageEvent(messageEvent);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communication) => {
          this._communication = communication;
        },
        true,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (sessionData) => {
        this._sessionData = sessionData;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localization) => {
        this._localization = localization;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(
        new IIDRoomEngine(),
        (roomEngine) => {
          this._roomEngine = roomEngine;
        },
        false,
        [
          { type: RoomEngineEvent.ROOM_DISPOSED, callback: __name((event) => this.onRoomDisposed(event), "callback") },
          { type: RoomEngineObjectEvent.REMOVED, callback: __name((event) => this.onObjectChanged(event), "callback") },
          { type: RoomEngineObjectEvent.UPDATED, callback: __name((event) => this.onObjectChanged(event), "callback") },
        ],
      ),
      new ComponentDependency(new IIDHabboRoomSessionManager(), null, false, [
        { type: RoomSessionEvent.STARTED, callback: __name((event) => this.onRoomStarted(event), "callback") },
      ]),
    ]);
  }
  ownsTarget(roomId, objectId) {
    if (this._roomEngine == null || roomId !== this._roomEngine.activeRoomId) return false;
    let roomObject = this._roomEngine.getRoomObject(roomId, objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    return (
      roomObject != null &&
      roomObject.getModel() != null &&
      roomObject.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID) === this._sessionData.userId
    );
  }
  matchesTarget(roomId, objectId) {
    return (
      this._furniId !== 0 && roomId === this._roomId && objectId === this._furniId && this.ownsTarget(roomId, objectId)
    );
  }
  onOpen(wiredLinkOpenMessageEvent) {
    let furniId = wiredLinkOpenMessageEvent.getParser().furniId;
    if (this.ownsTarget(this._roomEngine.activeRoomId, furniId)) {
      this.send(new WiredLinkGetConfigurationMessageComposer(furniId));
    }
  }
  onConfiguration(wiredLinkConfigurationMessageEvent) {
    let parser = wiredLinkConfigurationMessageEvent.getParser();
    if (this.ownsTarget(parser.roomId, parser.furniId)) {
      this._roomId = parser.roomId;
      this._furniId = parser.furniId;
      this._pendingConnectionsNetworkId = "0";
      this._selectedNetworkId = parser.selectedNetworkId;
      this._savedNetworkId = this._selectedNetworkId;
      this._receiveLocal = parser.receiveLocal;
      this._networks = parser.networks.concat();
      if (this._view == null) {
        this._view = new WiredLinkView(this, this._windowManager);
      }
      this._view.showConfiguration();
    }
  }
  onResult(wiredLinkOperationResultMessageEvent) {
    let parser = wiredLinkOperationResultMessageEvent.getParser();
    if (this.matchesTarget(parser.roomId, parser.furniId)) {
      if (parser.resultCode !== 0) {
        this._view.operationFailed(parser.resultCode, parser.operation);
        return;
      }
      if (parser.hasConfiguration) {
        this._selectedNetworkId = parser.selectedNetworkId;
      }
      if (this._savedNetworkId === parser.removedNetworkId) {
        this._savedNetworkId = "0";
      }
      this.removeNetwork(parser.removedNetworkId);
      for (let network of parser.networks) {
        let index = this.networkIndex(network.id);
        if (index < 0) {
          this._networks.push(network);
        } else {
          this._networks[index] = network;
        }
      }
      this._view.operationSucceeded(parser.operation, parser.removedNetworkId, parser.networks);
    }
  }
  onConnections(wiredLinkConnectionsMessageEvent) {
    let parser = wiredLinkConnectionsMessageEvent.getParser();
    if (!(
      !this.matchesTarget(parser.roomId, parser.furniId) || parser.networkId !== this._pendingConnectionsNetworkId
    )) {
      this._pendingConnectionsNetworkId = "0";
      this._view.showConnections(parser.networkId, parser.connections);
    }
  }
  onInvalidated(wiredLinkConfigurationInvalidatedMessageEvent) {
    let parser = wiredLinkConfigurationInvalidatedMessageEvent.getParser();
    if (this.matchesTarget(parser.roomId, parser.furniId)) {
      this.removeNetwork(parser.deletedNetworkId);
      if (this._selectedNetworkId === parser.deletedNetworkId) {
        this._selectedNetworkId = "0";
      }
      if (this._savedNetworkId === parser.deletedNetworkId) {
        this._savedNetworkId = "0";
      }
      this._view.networkDeleted(parser.deletedNetworkId);
    }
  }
  canEdit() {
    return this.ownsTarget(this._roomId, this._furniId) ? true : (this.invalidate(), false);
  }
  save(savedNetworkId, receiveLocal) {
    if (((receiveLocal = !!receiveLocal), !!this.canEdit())) {
      if (!this.canConnect(savedNetworkId)) {
        this._view.operationFailed(5, WiredLinkController.SAVE);
        return;
      }
      ((this._savedNetworkId = savedNetworkId),
        (this._receiveLocal = receiveLocal),
        this.send(new WiredLinkSaveConfigurationMessageComposer(this._furniId, savedNetworkId, receiveLocal)));
    }
  }
  setReceiveLocal(receiveLocal) {
    receiveLocal = !!receiveLocal;
    this.save(this._savedNetworkId, receiveLocal);
    if (receiveLocal && this._savedNetworkId === "0" && this._furniId !== 0) {
      this._view.showReceiveLocalInfo();
    }
  }
  validName(name, operation) {
    return name.length <= 255 && /\S/.test(name) ? true : (this._view.operationFailed(3, operation), false);
  }
  createNetwork(name) {
    if (this.validName(name, WiredLinkController.CREATE) && this.canEdit()) {
      this.send(new WiredLinkCreateNetworkMessageComposer(this._furniId, name));
    }
  }
  renameNetwork(networkId, name) {
    if (this.getNetwork(networkId) != null && this.validName(name, WiredLinkController.RENAME) && this.canEdit()) {
      this.send(new WiredLinkRenameNetworkMessageComposer(this._furniId, networkId, name));
    }
  }
  deleteNetwork(networkId) {
    if (this.getNetwork(networkId) != null && this.canEdit()) {
      this.send(new WiredLinkDeleteNetworkMessageComposer(this._furniId, networkId));
    }
  }
  getConnections(pendingConnectionsNetworkId) {
    if (this.getNetwork(pendingConnectionsNetworkId) != null && this.canEdit()) {
      this._pendingConnectionsNetworkId = pendingConnectionsNetworkId;
      this._view.showConnectionsLoading(pendingConnectionsNetworkId, this.getNetwork(pendingConnectionsNetworkId).name);
      this.send(new WiredLinkGetConnectionsMessageComposer(this._furniId, pendingConnectionsNetworkId));
    }
  }
  canConnect(networkId) {
    if (networkId === "0") return true;
    let network = this.getNetwork(networkId);
    return network != null && (!network.linkedInCurrentRoom || networkId === this._selectedNetworkId);
  }
  getNetwork(networkId) {
    let index = this.networkIndex(networkId);
    return index < 0 ? null : this._networks[index];
  }
  networkIndex(networkId) {
    for (let i = 0; i < this._networks.length; i++) if (this._networks[i].id === networkId) return i;
    return -1;
  }
  removeNetwork(networkId) {
    let index = this.networkIndex(networkId);
    if (index >= 0) {
      this._networks.splice(index, 1);
    }
  }
  visitRoom(roomId) {
    this.context.createLinkEvent(`navigator/goto/${roomId | 0}`);
  }
  send(messageComposer) {
    this._communication.connection.send(messageComposer);
  }
  onRoomDisposed(roomEngineEvent) {
    if (roomEngineEvent.roomId === this._roomId) {
      this.invalidate();
    }
  }
  onRoomStarted(roomSessionEvent) {
    this.invalidate();
  }
  onObjectChanged(roomEngineObjectEvent) {
    if (
      roomEngineObjectEvent.roomId === this._roomId &&
      roomEngineObjectEvent.objectId === this._furniId &&
      roomEngineObjectEvent.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE &&
      (roomEngineObjectEvent.type === RoomEngineObjectEvent.REMOVED || !this.ownsTarget(this._roomId, this._furniId))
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
      for (let messageEvent of this._messageEvents ?? [])
        this._communication.removeHabboConnectionMessageEvent(messageEvent);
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
