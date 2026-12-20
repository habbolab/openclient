var RoomManager = class RoomManager extends Component {
  static {
    __name(this, "RoomManager");
  }
  static ROOM_MANAGER_ERROR = -1;
  static ROOM_MANAGER_LOADING = 0;
  static ROOM_MANAGER_LOADED = 1;
  static ROOM_MANAGER_INITIALIZING = 2;
  static ROOM_MANAGER_INITIALIZED = 3;
  static CONTENT_PROCESSING_TIME_LIMIT_MILLISECONDS = 40;
  _rooms = new HabboMap();
  _contentLoader = null;
  _loadingContentTypes = [];
  _updateCategories = [];
  _messageListener = null;
  _unprocessedLoadedContentTypes = [];
  _skipContentProcessingForNextFrame = false;
  _limitContentProcessing = true;
  constructor(e, t = 0) {
    super(e, t);
    this.events.addEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_SUCCESS, this.onContentLoaded);
    this.events.addEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_FAILURE, this.onContentLoaded);
    this.events.addEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_CANCEL, this.onContentLoaded);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDRoomObjectFactory(), (objectFactory) => {
        this._objectFactory = objectFactory;
      }),
      new ComponentDependency(new IIDRoomObjectVisualizationFactory(), (visualizationFactory) => {
        this._visualizationFactory = visualizationFactory;
      }),
    ]);
  }
  set limitContentProcessing(limitContentProcessing) {
    this._limitContentProcessing = limitContentProcessing;
  }
  initComponent() {
    this._state = RoomManager.ROOM_MANAGER_LOADED;
    if (this._pendingInitXml != null) {
      let pendingInitXml = this._pendingInitXml;
      this._pendingInitXml = null;
      this.initialize(pendingInitXml, this._messageListener);
    }
  }
  dispose() {
    if (!this.disposed) {
      this.events.removeEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_SUCCESS, this.onContentLoaded);
      this.events.removeEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_FAILURE, this.onContentLoaded);
      this.events.removeEventListener?.(RoomContentLoadedEvent.CONTENT_LOAD_CANCEL, this.onContentLoaded);
      for (let e of this._rooms.getKeys()) {
        this._rooms.getValue(e)?.dispose();
        this._objectFactory.disposeRoomLogicData(e);
        this._visualizationFactory.disposeRoomVisualizationData(e);
      }
      this._rooms.dispose();
      this._messageListener = null;
      this._loadingContentTypes = [];
      this._updateCategories = [];
      this._contentLoader = null;
      this._objectFactory = null;
      this._visualizationFactory = null;
      this._unprocessedLoadedContentTypes = [];
      this._pendingInitXml = null;
      super.dispose();
    }
  }
  initialize(pendingInitXml, messageListener) {
    if (this._state === RoomManager.ROOM_MANAGER_LOADING)
      return this._pendingInitXml != null
        ? false
        : ((this._pendingInitXml = pendingInitXml), (this._messageListener = messageListener), true);
    if (this._state >= RoomManager.ROOM_MANAGER_INITIALIZING || pendingInitXml == null || this._contentLoader == null)
      return false;
    this._messageListener = messageListener;
    for (let r of this._contentLoader.getPlaceHolderTypes())
      if (!this._loadingContentTypes.includes(r)) {
        this._contentLoader.loadObjectContent(r, this.events);
        this._loadingContentTypes.push(r);
      }
    this._state = RoomManager.ROOM_MANAGER_INITIALIZING;
    return true;
  }
  update(e) {
    this.processLoadedContentTypes();
    for (let i = this._rooms.length - 1; i >= 0; i--) this._rooms.getWithIndex(i)?.update();
  }
  setContentLoader(contentLoader) {
    this._contentLoader?.dispose();
    this._contentLoader = contentLoader;
  }
  addObjectUpdateCategory(e) {
    if (!this._updateCategories.includes(e)) {
      this._updateCategories.push(e);
      for (let i = this._rooms.length - 1; i >= 0; i--) this._rooms.getWithIndex(i)?.addObjectUpdateCategory(e);
    }
  }
  removeObjectUpdateCategory(e) {
    let index = this._updateCategories.indexOf(e);
    if (!(index < 0)) {
      this._updateCategories.splice(index, 1);
      for (let i = this._rooms.length - 1; i >= 0; i--) this._rooms.getWithIndex(i)?.removeObjectUpdateCategory(e);
    }
  }
  createRoom(e, t) {
    if (this._state < RoomManager.ROOM_MANAGER_INITIALIZED) throw new RoomManagerException();
    if (this._rooms.getValue(e) != null) return null;
    let roomInstance = new RoomInstance(e, this);
    this._rooms.add(e, roomInstance);
    for (let i = this._updateCategories.length - 1; i >= 0; i--)
      roomInstance.addObjectUpdateCategory(this._updateCategories[i]);
    return roomInstance;
  }
  disposeRoom(e) {
    let t = this._rooms.remove(e) ?? null;
    t?.dispose();
    this._objectFactory.disposeRoomLogicData(e);
    this._visualizationFactory.disposeRoomVisualizationData(e);
    return t != null;
  }
  updateVariableFxConfigs(e, t) {
    this._objectFactory.updateVariableFxConfigs(e, t);
    this._visualizationFactory.updateVariableFxConfigs(e, t);
  }
  removeVariableFxConfigs(e, t) {
    this._objectFactory.removeVariableFxConfigs(e, t);
    this._visualizationFactory.removeVariableFxConfigs(e, t);
  }
  getRoom(e) {
    return this._rooms.getValue(e) ?? null;
  }
  getRoomWithIndex(e) {
    return this._rooms.getWithIndex(e) ?? null;
  }
  getRoomCount() {
    return this._rooms.length;
  }
  createRoomObjectManager(e) {
    return this._contentLoader?.getGraphicAssetCollection(e) != null;
  }
  createRoomObject(e, t, r, a) {
    if (this._state < RoomManager.ROOM_MANAGER_INITIALIZED) throw new RoomManagerException();
    let room = this.getRoom(e);
    if (!(room instanceof RoomInstance) || this._contentLoader == null || this._visualizationFactory == null)
      return null;
    let o = null;
    let d = null;
    let c = null;
    let f = null;
    let l = null;
    let b = r;
    let _ = false;
    if (this._contentLoader.hasInternalContent(r)) {
      b = r;
      f = r;
      l = r;
      o = this._contentLoader.getGraphicAssetCollection(r);
      d = this._contentLoader.getVisualizationXML(r);
      c = this._contentLoader.getLogicXML(r);
    } else {
      o = this._contentLoader.getGraphicAssetCollection(r);
      if (o == null) {
        _ = true;
        this._contentLoader.loadObjectContent(r, this.events);
        b = this._contentLoader.getPlaceHolderType(r);
        o = this._contentLoader.getGraphicAssetCollection(b);
      }
      d = this._contentLoader.getVisualizationXML(b);
      c = this._contentLoader.getLogicXML(b);
      if (d == null || o == null) return null;
      f = this._contentLoader.getVisualizationType(b);
      l = this._contentLoader.getLogicType(b);
    }
    let objectInternal = room.createObjectInternal(t, 1, r, a);
    if (objectInternal == null) return null;
    let roomObjectVisualizationInstance = this._visualizationFactory.createRoomObjectVisualizationInstance(f, e);
    if (roomObjectVisualizationInstance == null) {
      room.disposeObject(t, a);
      return null;
    }
    roomObjectVisualizationInstance.assetCollection = o;
    roomObjectVisualizationInstance.setExternalBaseUrls(
      this.context.configuration?.getProperty("stories.image_url_base") ?? "",
      this.context.configuration?.getProperty("extra_data_service_url") ?? "",
      this.context.configuration?.getBoolean("extra_data_batches_enabled") ?? false,
    );
    let roomObjectVisualizationDataInstance = this._visualizationFactory.getRoomObjectVisualizationDataInstance(
      b,
      f,
      d,
    );
    if (!roomObjectVisualizationInstance.initialize(roomObjectVisualizationDataInstance)) {
      room.disposeObject(t, a);
      return null;
    }
    objectInternal.setVisualization(roomObjectVisualizationInstance);
    let roomObjectLogic = this._objectFactory?.createRoomObjectLogic(l, e) ?? null;
    objectInternal.setEventHandler(roomObjectLogic);
    if (roomObjectLogic != null && c != null) {
      roomObjectLogic.initialize(c);
    }
    if (!_) {
      objectInternal.setInitialized(true);
    }
    this._contentLoader.roomObjectCreated(objectInternal, e);
    return objectInternal;
  }
  isContentAvailable() {
    return this._objectFactory?.isContentAvailable() ?? null;
  }
  processInitialContentLoad(e) {
    if (!(e == null || this._state === RoomManager.ROOM_MANAGER_ERROR)) {
      if (this._contentLoader == null) {
        this._state = RoomManager.ROOM_MANAGER_ERROR;
        return;
      }
      if (this._contentLoader.getGraphicAssetCollection(e) != null) {
        let index = this._loadingContentTypes.indexOf(e);
        if (index >= 0) {
          this._loadingContentTypes.splice(index, 1);
        }
        if (this._loadingContentTypes.length === 0) {
          this._state = RoomManager.ROOM_MANAGER_INITIALIZED;
          this._messageListener?.roomManagerInitialized(true);
        }
      } else {
        this._state = RoomManager.ROOM_MANAGER_ERROR;
        this._messageListener?.roomManagerInitialized(false);
      }
    }
  }
  processLoadedContentTypes() {
    if (this._skipContentProcessingForNextFrame) {
      this._skipContentProcessingForNextFrame = false;
      return;
    }
    if (this._contentLoader == null) return;
    let e = Date.now();
    for (; this._unprocessedLoadedContentTypes.length > 0;) {
      let t = this._unprocessedLoadedContentTypes.shift() ?? null;
      if (t == null) continue;
      if (!this._contentLoader.hasVisualizationXML(t)) {
        this._messageListener?.contentLoaded(t, false);
        return;
      }
      if (this._contentLoader.getGraphicAssetCollection(t) == null) {
        this._messageListener?.contentLoaded(t, false);
        return;
      }
      this.updateObjectContents(t);
      this._messageListener?.contentLoaded(t, true);
      if (this._loadingContentTypes.length > 0) {
        this.processInitialContentLoad(t);
      }
      if (Date.now() - e >= RoomManager.CONTENT_PROCESSING_TIME_LIMIT_MILLISECONDS && this._limitContentProcessing) {
        this._skipContentProcessingForNextFrame = true;
        break;
      }
    }
  }
  updateObjectContents(e) {
    if (e == null || this._contentLoader == null || this._visualizationFactory == null || this._objectFactory == null)
      return;
    let visualizationType = this._contentLoader.getVisualizationType(e);
    let logicType = this._contentLoader.getLogicType(e);
    let a = null;
    let s = null;
    let o = null;
    let d = null;
    for (let i = this._rooms.length - 1; i >= 0; i--) {
      let withIndex = this._rooms.getWithIndex(i) ?? null;
      let key = this._rooms.getKey(i) ?? "";
      if (withIndex == null) continue;
      let objectManagerIds = withIndex.getObjectManagerIds();
      let _ = false;
      for (let u of objectManagerIds) {
        let objectCountForType = withIndex.getObjectCountForType(e, u);
        for (let j = objectCountForType - 1; j >= 0; j--) {
          let objectWithIndexAndType = withIndex.getObjectWithIndexAndType(j, e, u);
          if (objectWithIndexAndType == null) continue;
          if (a == null) {
            s = this._contentLoader.getVisualizationXML(e);
            if (
              s == null ||
              ((o = this._contentLoader.getLogicXML(e)),
              (d = this._contentLoader.getGraphicAssetCollection(e)),
              d == null)
            )
              return;
            a = this._visualizationFactory.getRoomObjectVisualizationDataInstance(e, visualizationType, s);
          }
          let roomObjectVisualizationInstance = this._visualizationFactory.createRoomObjectVisualizationInstance(
            visualizationType,
            key,
          );
          if (roomObjectVisualizationInstance == null) {
            withIndex.disposeObject(objectWithIndexAndType.getId(), u);
            continue;
          }
          roomObjectVisualizationInstance.assetCollection = d;
          roomObjectVisualizationInstance.setExternalBaseUrls(
            this.context.configuration?.getProperty("stories.image_url_base") ?? "",
            this.context.configuration?.getProperty("extra_data_service_url") ?? "",
            this.context.configuration?.getBoolean("extra_data_batches_enabled") ?? false,
          );
          if (!roomObjectVisualizationInstance.initialize(a)) {
            withIndex.disposeObject(objectWithIndexAndType.getId(), u);
            continue;
          }
          objectWithIndexAndType.setVisualization(roomObjectVisualizationInstance);
          let roomObjectLogic = this._objectFactory.createRoomObjectLogic(logicType, key);
          objectWithIndexAndType.setEventHandler(roomObjectLogic);
          roomObjectLogic?.initialize(o);
          objectWithIndexAndType.setInitialized(true);
          this._messageListener?.objectInitialized(key, objectWithIndexAndType.getId(), u);
          _ = true;
        }
      }
      if (!withIndex.hasUninitializedObjects() && _) {
        this._messageListener?.objectsInitialized(key);
      }
    }
  }
  onContentLoaded = __name((e) => {
    if (this._contentLoader == null) return;
    let contentType = e.contentType ?? null;
    if (contentType == null) {
      this._messageListener?.contentLoaded(null, false);
      return;
    }
    if (!this._unprocessedLoadedContentTypes.includes(contentType)) {
      this._unprocessedLoadedContentTypes.push(contentType);
    }
  }, "onContentLoaded");
};
