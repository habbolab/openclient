var AvatarAssetDownloadManager = class AvatarAssetDownloadManager extends EventDispatcherWrapper {
  static {
    __name(this, "AvatarAssetDownloadManager");
  }
  static LIBRARY_LOADED = "LIBRARY_LOADED";
  static LIB_BODY = "hh_human_body";
  static LIB_ITEMS = "hh_human_item";
  static LIB_AVATAR_EDITOR = "hh_avatar_editor";
  static DOWNLOAD_SHIFT_INTERVAL_MS = 100;
  _manager;
  _libraries = new Map();
  _librariesByFigurePart = new Map();
  _assets;
  _incompleteFigures = new Map();
  _listeners = new Map();
  _avatarStructure;
  _libraryDownloadUrl;
  _mapUrl;
  _mapReady = false;
  _mapRetriesLeft = 3;
  _mapAssetLoader = null;
  _downloadShiftTimer;
  _initDownloadBuffer = [];
  _pendingDownloadQueue = [];
  _currentDownloads = [];
  _libraryNameTemplate;
  _missingMandatoryLibs = [AvatarAssetDownloadManager.LIB_BODY, AvatarAssetDownloadManager.LIB_ITEMS];
  _renderReadyListener = null;
  _maxConcurrentDownloads = 6;
  constructor(e, t, r, a, s, o) {
    super();
    this._manager = e;
    this._assets = t;
    this._avatarStructure = s;
    this._libraryDownloadUrl = a;
    this._mapUrl = r;
    this._libraryNameTemplate = o;
    if (a.includes("//rumba.sulake.com")) {
      this._maxConcurrentDownloads = 16;
    }
    let d = getOptionalEvents(this._avatarStructure.renderManager);
    if (d != null) {
      this._renderReadyListener = this.purgeInitDownloadBuffer;
      d.addEventListener?.("AVATAR_RENDER_READY", this._renderReadyListener);
    }
    let c = new URLRequest(r);
    let f = this._assets.getAssetByName("figuremap");
    if (f == null) {
      this._mapAssetLoader = this._assets.loadAssetFromFile("figuremap", c, "text/xml");
      this.addMapLoaderEventListeners();
    } else {
      let b = toXmlElementForAvatarAssets(f.content);
      this.loadFigureMapData(b);
    }
    this._downloadShiftTimer = new Timer(AvatarAssetDownloadManager.DOWNLOAD_SHIFT_INTERVAL_MS, 1);
    this._downloadShiftTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onNextDownloadTimeout);
  }
  dispose() {
    super.dispose();
    let e = getOptionalEvents(this._avatarStructure.renderManager);
    if (e != null && this._renderReadyListener != null) {
      e.removeEventListener?.("AVATAR_RENDER_READY", this._renderReadyListener);
    }
    this._libraries.clear();
    this._librariesByFigurePart.clear();
    this._incompleteFigures.clear();
    this._listeners.clear();
    this._pendingDownloadQueue = [];
    this._currentDownloads = [];
    this._initDownloadBuffer = [];
    this._downloadShiftTimer.stop();
    this._mapAssetLoader = null;
  }
  addMapLoaderEventListeners() {
    if (this._mapAssetLoader != null) {
      this._mapAssetLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onConfigurationComplete);
      this._mapAssetLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onConfigurationError);
    }
  }
  removeMapLoaderEventListeners() {
    if (this._mapAssetLoader != null) {
      this._mapAssetLoader.removeEventListener(
        AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE,
        this.onConfigurationComplete,
      );
      this._mapAssetLoader.removeEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onConfigurationError);
    }
  }
  onConfigurationError = __name((e) => {
    if (this.disposed) return;
    this._mapRetriesLeft--;
    if (this._mapRetriesLeft <= 0) {
      HabboWebTools.logEventLog(`Figuremap download error ${this._mapUrl}`);
      return;
    }
    let t = this._mapUrl.includes("?")
      ? `${this._mapUrl}&retry=${this._mapRetriesLeft}`
      : `${this._mapUrl}?retry=${this._mapRetriesLeft}`;
    this.removeMapLoaderEventListeners();
    this._mapAssetLoader = this._assets.loadAssetFromFile("figuremap", new URLRequest(t), "text/xml");
    this.addMapLoaderEventListeners();
  }, "onConfigurationError");
  onConfigurationComplete = __name((e) => {
    if (this.disposed) return;
    let t = e.target;
    let r = toXmlElementForAvatarAssets(t?.assetLoader?.content);
    this.loadFigureMapData(r);
  }, "onConfigurationComplete");
  loadFigureMapData(e) {
    if (e != null) {
      this.generateMap(e);
      this.loadMandatoryLibs();
      this._mapReady = true;
      this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
    }
  }
  loadMandatoryLibs() {
    let e = this._missingMandatoryLibs.slice();
    for (let t of e) {
      let r = this._libraries.get(t);
      if (r != null) {
        r.isMandatory = true;
        this.addToQueue(r);
      }
    }
    this._downloadShiftTimer.start();
  }
  purgeInitDownloadBuffer = __name((e) => {
    for (let [t, r] of this._initDownloadBuffer) this.loadFigureSetData(t, r);
    this._initDownloadBuffer = [];
  }, "purgeInitDownloadBuffer");
  generateMap(e) {
    for (let t of Array.from(e.getElementsByTagName("lib"))) {
      let r = new AvatarAssetDownloadLibrary(
        t.getAttribute("id") ?? "",
        t.getAttribute("revision") ?? "",
        this._libraryDownloadUrl,
        this._assets,
        this._libraryNameTemplate,
      );
      r.addEventListener(FlashEvent.COMPLETE, this.libraryComplete);
      this._libraries.set(r.libraryName, r);
      for (let a of Array.from(t.getElementsByTagName("part"))) {
        let s = `${a.getAttribute("type") ?? ""}:${a.getAttribute("id") ?? ""}`;
        let o = this._librariesByFigurePart.get(s) ?? [];
        o.push(r);
        this._librariesByFigurePart.set(s, o);
      }
    }
  }
  isReady(e) {
    return !this._mapReady || !readIsReadyFlag(this._avatarStructure.renderManager)
      ? false
      : this.getLibsToDownload(e).length === 0;
  }
  loadFigureSetData(e, t) {
    if (!this._mapReady || !readIsReadyFlag(this._avatarStructure.renderManager)) {
      this._initDownloadBuffer.push([e, t]);
      return;
    }
    let r = e.getFigureString();
    let a = this.getLibsToDownload(e);
    if (a.length > 0) {
      if (t != null && !t.disposed) {
        let s = this._listeners.get(r) ?? [];
        s.push(t);
        this._listeners.set(r, s);
      }
      this._incompleteFigures.set(r, a);
      for (let s of a) this.addToQueue(s);
      this._downloadShiftTimer.start();
    } else if (t != null && !t.disposed) {
      t.avatarImageReady(r);
    }
  }
  libraryComplete = __name((e) => {
    if (this.disposed) return;
    let t = e.target;
    if (t == null) return;
    let r = [];
    for (let [s, o] of this._incompleteFigures.entries())
      if (o.every((c) => c.isReady)) {
        r.push(s);
        for (let c of this._listeners.get(s) ?? [])
          if (c != null && !c.disposed) {
            c.avatarImageReady(s);
          }
        this._listeners.delete(s);
      }
    for (let s of r) this._incompleteFigures.delete(s);
    let a = this._missingMandatoryLibs.indexOf(t.libraryName);
    if (a !== -1) {
      this._missingMandatoryLibs.splice(a, 1);
      if (this._missingMandatoryLibs.length === 0 && this._manager != null && typeof this._manager == "object") {
        this._manager.onMandatoryLibrariesReady?.call(this._manager);
      }
    }
    this._currentDownloads = this._currentDownloads.filter((s) => s.libraryName !== t.libraryName);
    if (r.length > 0) {
      this.dispatchEvent(new LibraryLoadedEvent(AvatarAssetDownloadManager.LIBRARY_LOADED, t.libraryName));
    }
    this._downloadShiftTimer.start();
  }, "libraryComplete");
  isMissingMandatoryLibs() {
    return this._missingMandatoryLibs.length > 0;
  }
  getLibsToDownload(e) {
    let t = [];
    let r = this._avatarStructure.figureData;
    if (r == null) return t;
    for (let a of e.getPartTypeIds()) {
      let s = r.getSetType(a);
      if (s == null) continue;
      let o = e.getPartSetId(a);
      let d = s.getPartSet(o);
      if (d != null)
        for (let c of d.parts) {
          let f = `${c.type}:${c.id}`;
          for (let l of this._librariesByFigurePart.get(f) ?? [])
            if (!l.isReady && !t.includes(l)) {
              t.push(l);
            }
        }
    }
    return t;
  }
  processPending() {
    for (; this._pendingDownloadQueue.length > 0 && this._currentDownloads.length < this._maxConcurrentDownloads;) {
      let e = this._pendingDownloadQueue.shift();
      if (e != null) {
        this._currentDownloads.push(e);
        e.startDownloading();
      }
    }
  }
  addToQueue(e) {
    if (!e.isReady && !this._pendingDownloadQueue.includes(e) && !this._currentDownloads.includes(e)) {
      this._pendingDownloadQueue.push(e);
    }
  }
  onNextDownloadTimeout = __name((e = null) => {
    this.processPending();
  }, "onNextDownloadTimeout");
  purge() {
    for (let e of this._libraries.values())
      if (e.isReady && !e.isMandatory) {
        e.purge();
      }
  }
};
