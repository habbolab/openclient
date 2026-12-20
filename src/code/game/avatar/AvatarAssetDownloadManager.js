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
  constructor(manager, assets, mapUrl, libraryDownloadUrl, avatarStructure, libraryNameTemplate) {
    super();
    this._manager = manager;
    this._assets = assets;
    this._avatarStructure = avatarStructure;
    this._libraryDownloadUrl = libraryDownloadUrl;
    this._mapUrl = mapUrl;
    this._libraryNameTemplate = libraryNameTemplate;
    if (libraryDownloadUrl.includes("//rumba.sulake.com")) {
      this._maxConcurrentDownloads = 16;
    }
    let optionalEvents = getOptionalEvents(this._avatarStructure.renderManager);
    if (optionalEvents != null) {
      this._renderReadyListener = this.purgeInitDownloadBuffer;
      optionalEvents.addEventListener?.("AVATAR_RENDER_READY", this._renderReadyListener);
    }
    let urlRequest = new URLRequest(mapUrl);
    let assetByName = this._assets.getAssetByName("figuremap");
    if (assetByName == null) {
      this._mapAssetLoader = this._assets.loadAssetFromFile("figuremap", urlRequest, "text/xml");
      this.addMapLoaderEventListeners();
    } else {
      let b = toXmlElementForAvatarAssets(assetByName.content);
      this.loadFigureMapData(b);
    }
    this._downloadShiftTimer = new Timer(AvatarAssetDownloadManager.DOWNLOAD_SHIFT_INTERVAL_MS, 1);
    this._downloadShiftTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onNextDownloadTimeout);
  }
  dispose() {
    super.dispose();
    let optionalEvents = getOptionalEvents(this._avatarStructure.renderManager);
    if (optionalEvents != null && this._renderReadyListener != null) {
      optionalEvents.removeEventListener?.("AVATAR_RENDER_READY", this._renderReadyListener);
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
    let target = e.target;
    let r = toXmlElementForAvatarAssets(target?.assetLoader?.content);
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
      let avatarAssetDownloadLibrary = new AvatarAssetDownloadLibrary(
        t.getAttribute("id") ?? "",
        t.getAttribute("revision") ?? "",
        this._libraryDownloadUrl,
        this._assets,
        this._libraryNameTemplate,
      );
      avatarAssetDownloadLibrary.addEventListener(FlashEvent.COMPLETE, this.libraryComplete);
      this._libraries.set(avatarAssetDownloadLibrary.libraryName, avatarAssetDownloadLibrary);
      for (let a of Array.from(t.getElementsByTagName("part"))) {
        let s = `${a.getAttribute("type") ?? ""}:${a.getAttribute("id") ?? ""}`;
        let o = this._librariesByFigurePart.get(s) ?? [];
        o.push(avatarAssetDownloadLibrary);
        this._librariesByFigurePart.set(s, o);
      }
    }
  }
  isReady(avatarFigureContainer) {
    return !this._mapReady || !readIsReadyFlag(this._avatarStructure.renderManager)
      ? false
      : this.getLibsToDownload(avatarFigureContainer).length === 0;
  }
  loadFigureSetData(avatarFigureContainer, unknownIHabboAvatar1) {
    if (!this._mapReady || !readIsReadyFlag(this._avatarStructure.renderManager)) {
      this._initDownloadBuffer.push([avatarFigureContainer, unknownIHabboAvatar1]);
      return;
    }
    let figureString = avatarFigureContainer.getFigureString();
    let libsToDownload = this.getLibsToDownload(avatarFigureContainer);
    if (libsToDownload.length > 0) {
      if (unknownIHabboAvatar1 != null && !unknownIHabboAvatar1.disposed) {
        let s = this._listeners.get(figureString) ?? [];
        s.push(unknownIHabboAvatar1);
        this._listeners.set(figureString, s);
      }
      this._incompleteFigures.set(figureString, libsToDownload);
      for (let s of libsToDownload) this.addToQueue(s);
      this._downloadShiftTimer.start();
    } else if (unknownIHabboAvatar1 != null && !unknownIHabboAvatar1.disposed) {
      unknownIHabboAvatar1.avatarImageReady(figureString);
    }
  }
  libraryComplete = __name((e) => {
    if (this.disposed) return;
    let target = e.target;
    if (target == null) return;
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
    let index = this._missingMandatoryLibs.indexOf(target.libraryName);
    if (index !== -1) {
      this._missingMandatoryLibs.splice(index, 1);
      if (this._missingMandatoryLibs.length === 0 && this._manager != null && typeof this._manager == "object") {
        this._manager.onMandatoryLibrariesReady?.call(this._manager);
      }
    }
    this._currentDownloads = this._currentDownloads.filter((s) => s.libraryName !== target.libraryName);
    if (r.length > 0) {
      this.dispatchEvent(new LibraryLoadedEvent(AvatarAssetDownloadManager.LIBRARY_LOADED, target.libraryName));
    }
    this._downloadShiftTimer.start();
  }, "libraryComplete");
  isMissingMandatoryLibs() {
    return this._missingMandatoryLibs.length > 0;
  }
  getLibsToDownload(avatarFigureContainer) {
    let t = [];
    let figureData = this._avatarStructure.figureData;
    if (figureData == null) return t;
    for (let a of avatarFigureContainer.getPartTypeIds()) {
      let setType = figureData.getSetType(a);
      if (setType == null) continue;
      let partSetId = avatarFigureContainer.getPartSetId(a);
      let partSet = setType.getPartSet(partSetId);
      if (partSet != null)
        for (let c of partSet.parts) {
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
  addToQueue(avatarAssetDownloadLibrary) {
    if (
      !avatarAssetDownloadLibrary.isReady &&
      !this._pendingDownloadQueue.includes(avatarAssetDownloadLibrary) &&
      !this._currentDownloads.includes(avatarAssetDownloadLibrary)
    ) {
      this._pendingDownloadQueue.push(avatarAssetDownloadLibrary);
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
