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
  constructor(context, flags = 0) {
    super(context, flags);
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
      for (let roomId of this._rooms.getKeys()) {
        this._rooms.getValue(roomId)?.dispose();
        this._objectFactory.disposeRoomLogicData(roomId);
        this._visualizationFactory.disposeRoomVisualizationData(roomId);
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
    for (let contentType of this._contentLoader.getPlaceHolderTypes())
      if (!this._loadingContentTypes.includes(contentType)) {
        this._contentLoader.loadObjectContent(contentType, this.events);
        this._loadingContentTypes.push(contentType);
      }
    this._state = RoomManager.ROOM_MANAGER_INITIALIZING;
    return true;
  }
  update(delta) {
    this.processLoadedContentTypes();
    for (let i = this._rooms.length - 1; i >= 0; i--) this._rooms.getWithIndex(i)?.update();
  }
  setContentLoader(contentLoader) {
    this._contentLoader?.dispose();
    this._contentLoader = contentLoader;
  }
  addObjectUpdateCategory(category) {
    if (!this._updateCategories.includes(category)) {
      this._updateCategories.push(category);
      for (let i = this._rooms.length - 1; i >= 0; i--) this._rooms.getWithIndex(i)?.addObjectUpdateCategory(category);
    }
  }
  removeObjectUpdateCategory(category) {
    let index = this._updateCategories.indexOf(category);
    if (!(index < 0)) {
      this._updateCategories.splice(index, 1);
      for (let i = this._rooms.length - 1; i >= 0; i--)
        this._rooms.getWithIndex(i)?.removeObjectUpdateCategory(category);
    }
  }
  createRoom(roomId, xml) {
    if (this._state < RoomManager.ROOM_MANAGER_INITIALIZED) throw new RoomManagerException();
    if (this._rooms.getValue(roomId) != null) return null;
    let roomInstance = new RoomInstance(roomId, this);
    this._rooms.add(roomId, roomInstance);
    for (let i = this._updateCategories.length - 1; i >= 0; i--)
      roomInstance.addObjectUpdateCategory(this._updateCategories[i]);
    return roomInstance;
  }
  disposeRoom(roomId) {
    let room = this._rooms.remove(roomId) ?? null;
    room?.dispose();
    this._objectFactory.disposeRoomLogicData(roomId);
    this._visualizationFactory.disposeRoomVisualizationData(roomId);
    return room != null;
  }
  updateVariableFxConfigs(roomId, configs) {
    this._objectFactory.updateVariableFxConfigs(roomId, configs);
    this._visualizationFactory.updateVariableFxConfigs(roomId, configs);
  }
  removeVariableFxConfigs(roomId, configIds) {
    this._objectFactory.removeVariableFxConfigs(roomId, configIds);
    this._visualizationFactory.removeVariableFxConfigs(roomId, configIds);
  }
  getRoom(roomId) {
    return this._rooms.getValue(roomId) ?? null;
  }
  getRoomWithIndex(index) {
    return this._rooms.getWithIndex(index) ?? null;
  }
  getRoomCount() {
    return this._rooms.length;
  }
  createRoomObjectManager(type) {
    return this._contentLoader?.getGraphicAssetCollection(type) != null;
  }
  createRoomObject(roomId, objectId, type, category) {
    if (this._state < RoomManager.ROOM_MANAGER_INITIALIZED) throw new RoomManagerException();
    let room = this.getRoom(roomId);
    if (!(room instanceof RoomInstance) || this._contentLoader == null || this._visualizationFactory == null)
      return null;
    let assetCollection = null;
    let visualizationXml = null;
    let logicXml = null;
    let visualizationType = null;
    let logicType = null;
    let resolvedType = type;
    let isPlaceholder = false;
    if (this._contentLoader.hasInternalContent(type)) {
      resolvedType = type;
      visualizationType = type;
      logicType = type;
      assetCollection = this._contentLoader.getGraphicAssetCollection(type);
      visualizationXml = this._contentLoader.getVisualizationXML(type);
      logicXml = this._contentLoader.getLogicXML(type);
    } else {
      assetCollection = this._contentLoader.getGraphicAssetCollection(type);
      if (assetCollection == null) {
        isPlaceholder = true;
        this._contentLoader.loadObjectContent(type, this.events);
        resolvedType = this._contentLoader.getPlaceHolderType(type);
        assetCollection = this._contentLoader.getGraphicAssetCollection(resolvedType);
      }
      visualizationXml = this._contentLoader.getVisualizationXML(resolvedType);
      logicXml = this._contentLoader.getLogicXML(resolvedType);
      if (visualizationXml == null || assetCollection == null) return null;
      visualizationType = this._contentLoader.getVisualizationType(resolvedType);
      logicType = this._contentLoader.getLogicType(resolvedType);
    }
    let objectInternal = room.createObjectInternal(objectId, 1, type, category);
    if (objectInternal == null) return null;
    let roomObjectVisualizationInstance = this._visualizationFactory.createRoomObjectVisualizationInstance(
      visualizationType,
      roomId,
    );
    if (roomObjectVisualizationInstance == null) {
      room.disposeObject(objectId, category);
      return null;
    }
    roomObjectVisualizationInstance.assetCollection = assetCollection;
    roomObjectVisualizationInstance.setExternalBaseUrls(
      this.context.configuration?.getProperty("stories.image_url_base") ?? "",
      this.context.configuration?.getProperty("extra_data_service_url") ?? "",
      this.context.configuration?.getBoolean("extra_data_batches_enabled") ?? false,
    );
    let roomObjectVisualizationDataInstance = this._visualizationFactory.getRoomObjectVisualizationDataInstance(
      resolvedType,
      visualizationType,
      visualizationXml,
    );
    if (!roomObjectVisualizationInstance.initialize(roomObjectVisualizationDataInstance)) {
      room.disposeObject(objectId, category);
      return null;
    }
    objectInternal.setVisualization(roomObjectVisualizationInstance);
    let roomObjectLogic = this._objectFactory?.createRoomObjectLogic(logicType, roomId) ?? null;
    objectInternal.setEventHandler(roomObjectLogic);
    if (roomObjectLogic != null && logicXml != null) {
      roomObjectLogic.initialize(logicXml);
    }
    if (!isPlaceholder) {
      objectInternal.setInitialized(true);
    }
    this._contentLoader.roomObjectCreated(objectInternal, roomId);
    return objectInternal;
  }
  isContentAvailable() {
    return this._objectFactory?.isContentAvailable() ?? null;
  }
  processInitialContentLoad(contentType) {
    if (!(contentType == null || this._state === RoomManager.ROOM_MANAGER_ERROR)) {
      if (this._contentLoader == null) {
        this._state = RoomManager.ROOM_MANAGER_ERROR;
        return;
      }
      if (this._contentLoader.getGraphicAssetCollection(contentType) != null) {
        let index = this._loadingContentTypes.indexOf(contentType);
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
    let startTime = Date.now();
    for (; this._unprocessedLoadedContentTypes.length > 0;) {
      let contentType = this._unprocessedLoadedContentTypes.shift() ?? null;
      if (contentType == null) continue;
      if (!this._contentLoader.hasVisualizationXML(contentType)) {
        this._messageListener?.contentLoaded(contentType, false);
        return;
      }
      if (this._contentLoader.getGraphicAssetCollection(contentType) == null) {
        this._messageListener?.contentLoaded(contentType, false);
        return;
      }
      this.updateObjectContents(contentType);
      this._messageListener?.contentLoaded(contentType, true);
      if (this._loadingContentTypes.length > 0) {
        this.processInitialContentLoad(contentType);
      }
      if (
        Date.now() - startTime >= RoomManager.CONTENT_PROCESSING_TIME_LIMIT_MILLISECONDS &&
        this._limitContentProcessing
      ) {
        this._skipContentProcessingForNextFrame = true;
        break;
      }
    }
  }
  updateObjectContents(contentType) {
    if (
      contentType == null ||
      this._contentLoader == null ||
      this._visualizationFactory == null ||
      this._objectFactory == null
    )
      return;
    let visualizationType = this._contentLoader.getVisualizationType(contentType);
    let logicType = this._contentLoader.getLogicType(contentType);
    let visualizationData = null;
    let visualizationXml = null;
    let logicXml = null;
    let assetCollection = null;
    for (let i = this._rooms.length - 1; i >= 0; i--) {
      let withIndex = this._rooms.getWithIndex(i) ?? null;
      let key = this._rooms.getKey(i) ?? "";
      if (withIndex == null) continue;
      let objectManagerIds = withIndex.getObjectManagerIds();
      let anyInitialized = false;
      for (let category of objectManagerIds) {
        let objectCountForType = withIndex.getObjectCountForType(contentType, category);
        for (let j = objectCountForType - 1; j >= 0; j--) {
          let objectWithIndexAndType = withIndex.getObjectWithIndexAndType(j, contentType, category);
          if (objectWithIndexAndType == null) continue;
          if (visualizationData == null) {
            visualizationXml = this._contentLoader.getVisualizationXML(contentType);
            if (
              visualizationXml == null ||
              ((logicXml = this._contentLoader.getLogicXML(contentType)),
              (assetCollection = this._contentLoader.getGraphicAssetCollection(contentType)),
              assetCollection == null)
            )
              return;
            visualizationData = this._visualizationFactory.getRoomObjectVisualizationDataInstance(
              contentType,
              visualizationType,
              visualizationXml,
            );
          }
          let roomObjectVisualizationInstance = this._visualizationFactory.createRoomObjectVisualizationInstance(
            visualizationType,
            key,
          );
          if (roomObjectVisualizationInstance == null) {
            withIndex.disposeObject(objectWithIndexAndType.getId(), category);
            continue;
          }
          roomObjectVisualizationInstance.assetCollection = assetCollection;
          roomObjectVisualizationInstance.setExternalBaseUrls(
            this.context.configuration?.getProperty("stories.image_url_base") ?? "",
            this.context.configuration?.getProperty("extra_data_service_url") ?? "",
            this.context.configuration?.getBoolean("extra_data_batches_enabled") ?? false,
          );
          if (!roomObjectVisualizationInstance.initialize(visualizationData)) {
            withIndex.disposeObject(objectWithIndexAndType.getId(), category);
            continue;
          }
          objectWithIndexAndType.setVisualization(roomObjectVisualizationInstance);
          let roomObjectLogic = this._objectFactory.createRoomObjectLogic(logicType, key);
          objectWithIndexAndType.setEventHandler(roomObjectLogic);
          roomObjectLogic?.initialize(logicXml);
          objectWithIndexAndType.setInitialized(true);
          this._messageListener?.objectInitialized(key, objectWithIndexAndType.getId(), category);
          anyInitialized = true;
        }
      }
      if (!withIndex.hasUninitializedObjects() && anyInitialized) {
        this._messageListener?.objectsInitialized(key);
      }
    }
  }
  onContentLoaded = __name((event) => {
    if (this._contentLoader == null) return;
    let contentType = event.contentType ?? null;
    if (contentType == null) {
      this._messageListener?.contentLoaded(null, false);
      return;
    }
    if (!this._unprocessedLoadedContentTypes.includes(contentType)) {
      this._unprocessedLoadedContentTypes.push(contentType);
    }
  }, "onContentLoaded");
};
