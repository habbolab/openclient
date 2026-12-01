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
      new ComponentDependency(new IIDRoomObjectFactory(), (e) => {
        this._objectFactory = e;
      }),
      new ComponentDependency(new IIDRoomObjectVisualizationFactory(), (e) => {
        this._visualizationFactory = e;
      }),
    ]);
  }
  set limitContentProcessing(e) {
    this._limitContentProcessing = e;
  }
  initComponent() {
    this._state = RoomManager.ROOM_MANAGER_LOADED;
    if (this._pendingInitXml != null) {
      let e = this._pendingInitXml;
      this._pendingInitXml = null;
      this.initialize(e, this._messageListener);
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
  initialize(e, t) {
    if (this._state === RoomManager.ROOM_MANAGER_LOADING)
      return this._pendingInitXml != null ? false : ((this._pendingInitXml = e), (this._messageListener = t), true);
    if (this._state >= RoomManager.ROOM_MANAGER_INITIALIZING || e == null || this._contentLoader == null) return false;
    this._messageListener = t;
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
    for (let t = this._rooms.length - 1; t >= 0; t--) this._rooms.getWithIndex(t)?.update();
  }
  setContentLoader(e) {
    this._contentLoader?.dispose();
    this._contentLoader = e;
  }
  addObjectUpdateCategory(e) {
    if (!this._updateCategories.includes(e)) {
      this._updateCategories.push(e);
      for (let t = this._rooms.length - 1; t >= 0; t--) this._rooms.getWithIndex(t)?.addObjectUpdateCategory(e);
    }
  }
  removeObjectUpdateCategory(e) {
    let t = this._updateCategories.indexOf(e);
    if (!(t < 0)) {
      this._updateCategories.splice(t, 1);
      for (let r = this._rooms.length - 1; r >= 0; r--) this._rooms.getWithIndex(r)?.removeObjectUpdateCategory(e);
    }
  }
  createRoom(e, t) {
    if (this._state < RoomManager.ROOM_MANAGER_INITIALIZED) throw new RoomManagerException();
    if (this._rooms.getValue(e) != null) return null;
    let r = new RoomInstance(e, this);
    this._rooms.add(e, r);
    for (let a = this._updateCategories.length - 1; a >= 0; a--) r.addObjectUpdateCategory(this._updateCategories[a]);
    return r;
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
    let s = this.getRoom(e);
    if (!(s instanceof RoomInstance) || this._contentLoader == null || this._visualizationFactory == null) return null;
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
    let m = s.createObjectInternal(t, 1, r, a);
    if (m == null) return null;
    let v = this._visualizationFactory.createRoomObjectVisualizationInstance(f, e);
    if (v == null) {
      s.disposeObject(t, a);
      return null;
    }
    v.assetCollection = o;
    v.setExternalBaseUrls(
      this.context.configuration?.getProperty("stories.image_url_base") ?? "",
      this.context.configuration?.getProperty("extra_data_service_url") ?? "",
      this.context.configuration?.getBoolean("extra_data_batches_enabled") ?? false,
    );
    let w = this._visualizationFactory.getRoomObjectVisualizationDataInstance(b, f, d);
    if (!v.initialize(w)) {
      s.disposeObject(t, a);
      return null;
    }
    m.setVisualization(v);
    let I = this._objectFactory?.createRoomObjectLogic(l, e) ?? null;
    m.setEventHandler(I);
    if (I != null && c != null) {
      I.initialize(c);
    }
    if (!_) {
      m.setInitialized(true);
    }
    this._contentLoader.roomObjectCreated(m, e);
    return m;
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
        let t = this._loadingContentTypes.indexOf(e);
        if (t >= 0) {
          this._loadingContentTypes.splice(t, 1);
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
    let t = this._contentLoader.getVisualizationType(e);
    let r = this._contentLoader.getLogicType(e);
    let a = null;
    let s = null;
    let o = null;
    let d = null;
    for (let c = this._rooms.length - 1; c >= 0; c--) {
      let f = this._rooms.getWithIndex(c) ?? null;
      let l = this._rooms.getKey(c) ?? "";
      if (f == null) continue;
      let b = f.getObjectManagerIds();
      let _ = false;
      for (let u of b) {
        let p = f.getObjectCountForType(e, u);
        for (let m = p - 1; m >= 0; m--) {
          let v = f.getObjectWithIndexAndType(m, e, u);
          if (v == null) continue;
          if (a == null) {
            s = this._contentLoader.getVisualizationXML(e);
            if (
              s == null ||
              ((o = this._contentLoader.getLogicXML(e)),
              (d = this._contentLoader.getGraphicAssetCollection(e)),
              d == null)
            )
              return;
            a = this._visualizationFactory.getRoomObjectVisualizationDataInstance(e, t, s);
          }
          let w = this._visualizationFactory.createRoomObjectVisualizationInstance(t, l);
          if (w == null) {
            f.disposeObject(v.getId(), u);
            continue;
          }
          w.assetCollection = d;
          w.setExternalBaseUrls(
            this.context.configuration?.getProperty("stories.image_url_base") ?? "",
            this.context.configuration?.getProperty("extra_data_service_url") ?? "",
            this.context.configuration?.getBoolean("extra_data_batches_enabled") ?? false,
          );
          if (!w.initialize(a)) {
            f.disposeObject(v.getId(), u);
            continue;
          }
          v.setVisualization(w);
          let I = this._objectFactory.createRoomObjectLogic(r, l);
          v.setEventHandler(I);
          I?.initialize(o);
          v.setInitialized(true);
          this._messageListener?.objectInitialized(l, v.getId(), u);
          _ = true;
        }
      }
      if (!f.hasUninitializedObjects() && _) {
        this._messageListener?.objectsInitialized(l);
      }
    }
  }
  onContentLoaded = __name((e) => {
    if (this._contentLoader == null) return;
    let t = e.contentType ?? null;
    if (t == null) {
      this._messageListener?.contentLoaded(null, false);
      return;
    }
    if (!this._unprocessedLoadedContentTypes.includes(t)) {
      this._unprocessedLoadedContentTypes.push(t);
    }
  }, "onContentLoaded");
};
