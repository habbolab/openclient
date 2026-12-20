var EffectAssetDownloadManager = class EffectAssetDownloadManager extends EventDispatcherWrapper {
  static {
    __name(this, "EffectAssetDownloadManager");
  }
  static LIBRARY_LOADED = "LIBRARY_LOADED";
  static DOWNLOAD_SHIFT_INTERVAL_MS = 100;
  static MAX_SIMULTANEOUS_DOWNLOADS = 2;
  _missingMandatoryLibs = ["dance.1", "dance.2", "dance.3", "dance.4"];
  _map = new Map();
  _mapRetriesLeft = 3;
  _mapAssetLoader = null;
  _assets;
  _mapReady = false;
  _mapUrl;
  _libraryDownloadUrl;
  _libraryNameTemplate;
  _avatarStructure;
  _listeners = new Map();
  _pendingLibrariesByEffectId = new Map();
  _downloadShiftTimer;
  _initDownloadBuffer = [];
  _pendingDownloadQueue = [];
  _currentDownloads = [];
  _renderReadyListener = null;
  constructor(assets, mapUrl, libraryDownloadUrl, avatarStructure, libraryNameTemplate) {
    super();
    this._assets = assets;
    this._avatarStructure = avatarStructure;
    this._mapUrl = mapUrl;
    this._libraryDownloadUrl = libraryDownloadUrl;
    this._libraryNameTemplate = libraryNameTemplate;
    let urlRequest = new URLRequest(this._mapUrl);
    let assetByName = this._assets.getAssetByName("effectmap");
    if (assetByName == null) {
      this._mapAssetLoader = this._assets.loadAssetFromFile("effectmap", urlRequest, "text/xml");
      this.addMapLoaderEventListeners();
    } else {
      let f = assetByName;
      this.loadEffectMapData(toXmlElementForEffectAssets(f.content));
    }
    this._downloadShiftTimer = new Timer(EffectAssetDownloadManager.DOWNLOAD_SHIFT_INTERVAL_MS, 1);
    this._downloadShiftTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onNextDownloadTimeout);
    let optionalEventsForEffects = getOptionalEventsForEffects(this._avatarStructure.renderManager);
    if (optionalEventsForEffects != null) {
      this._renderReadyListener = this.purgeInitDownloadBuffer;
      optionalEventsForEffects.addEventListener?.("AVATAR_RENDER_READY", this._renderReadyListener);
    }
  }
  loadMandatoryLibs() {
    for (let e of this._missingMandatoryLibs.slice()) for (let t of this._map.get(e) ?? []) this.addToQueue(t);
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
  onConfigurationComplete = __name((e) => {
    if (this.disposed) return;
    let target = e.target;
    this.loadEffectMapData(toXmlElementForEffectAssets(target?.assetLoader?.content));
  }, "onConfigurationComplete");
  onConfigurationError = __name((e) => {
    if (this.disposed) return;
    this._mapRetriesLeft--;
    if (this._mapRetriesLeft <= 0) {
      HabboWebTools.logEventLog(`Effect download error ${this._mapUrl}`);
      return;
    }
    let t = this._mapUrl.includes("?")
      ? `${this._mapUrl}&retry=${this._mapRetriesLeft}`
      : `${this._mapUrl}?retry=${this._mapRetriesLeft}`;
    this.removeMapLoaderEventListeners();
    this._mapAssetLoader = this._assets.loadAssetFromFile("effectmap", new URLRequest(t), "text/xml");
    this.addMapLoaderEventListeners();
  }, "onConfigurationError");
  loadEffectMapData(e) {
    if (e != null) {
      this.generateMap(e);
      this.loadMandatoryLibs();
      this._mapReady = true;
      this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
    }
  }
  generateMap(e) {
    for (let t of Array.from(e.getElementsByTagName("effect"))) {
      let effectAssetDownloadLibrary = new EffectAssetDownloadLibrary(
        t.getAttribute("lib") ?? "",
        "0",
        this._libraryDownloadUrl,
        this._assets,
        this._libraryNameTemplate,
      );
      effectAssetDownloadLibrary.addEventListener(FlashEvent.COMPLETE, this.libraryComplete);
      let attribute = t.getAttribute("id") ?? "";
      let s = this._map.get(attribute) ?? [];
      s.push(effectAssetDownloadLibrary);
      this._map.set(attribute, s);
    }
  }
  libraryComplete = __name((e) => {
    if (this.disposed) return;
    let target = e.target;
    if (target == null) return;
    let r = target.animation?.toDomElement();
    if (r != null) {
      this._avatarStructure.registerAnimation(r);
    }
    let a = [];
    for (let [s, o] of this._pendingLibrariesByEffectId.entries())
      if (o.every((c) => c.isReady)) {
        a.push(s);
        for (let c of this._listeners.get(s) ?? [])
          if (c != null && !c.disposed) {
            c.avatarEffectReady(Number.parseInt(s, 10));
          }
        this._listeners.delete(s);
      }
    for (let s of a) this._pendingLibrariesByEffectId.delete(s);
    this._currentDownloads = this._currentDownloads.filter((s) => s.name !== target.name);
    if (a.length > 0) {
      this.dispatchEvent(new LibraryLoadedEvent(EffectAssetDownloadManager.LIBRARY_LOADED, target.name));
    }
    this._downloadShiftTimer.start();
  }, "libraryComplete");
  isReady(e) {
    return !this._mapReady || !readIsReadyFlagForEffects(this._avatarStructure.renderManager)
      ? false
      : this.getLibsToDownload(e).length === 0;
  }
  loadEffectData(e, t) {
    if (!this._mapReady || !readIsReadyFlagForEffects(this._avatarStructure.renderManager)) {
      this._initDownloadBuffer.push([e, t]);
      return;
    }
    let libsToDownload = this.getLibsToDownload(e);
    if (libsToDownload.length > 0) {
      if (t != null && !t.disposed) {
        let a = this._listeners.get(String(e)) ?? [];
        a.push(t);
        this._listeners.set(String(e), a);
      }
      this._pendingLibrariesByEffectId.set(String(e), libsToDownload);
      for (let a of libsToDownload) this.addToQueue(a);
    } else if (t != null && !t.disposed) {
      t.avatarEffectReady(e);
    }
  }
  getLibsToDownload(e) {
    let t = [];
    for (let r of this._map.get(String(e)) ?? [])
      if (!r.isReady && !t.includes(r)) {
        t.push(r);
      }
    return t;
  }
  processPending() {
    for (
      ;
      this._pendingDownloadQueue.length > 0 &&
      this._currentDownloads.length < EffectAssetDownloadManager.MAX_SIMULTANEOUS_DOWNLOADS;
    ) {
      let e = this._pendingDownloadQueue.shift();
      if (e != null) {
        e.startDownloading();
        this._currentDownloads.push(e);
      }
    }
  }
  addToQueue(effectAssetDownloadLibrary) {
    if (
      !effectAssetDownloadLibrary.isReady &&
      !this._pendingDownloadQueue.includes(effectAssetDownloadLibrary) &&
      !this._currentDownloads.includes(effectAssetDownloadLibrary)
    ) {
      this._pendingDownloadQueue.push(effectAssetDownloadLibrary);
      this.processPending();
    }
  }
  onNextDownloadTimeout = __name((e = null) => {
    this.processPending();
  }, "onNextDownloadTimeout");
  purgeInitDownloadBuffer = __name((e) => {
    for (let [t, r] of this._initDownloadBuffer) this.loadEffectData(t, r);
    this._initDownloadBuffer = [];
  }, "purgeInitDownloadBuffer");
  get map() {
    return this._map;
  }
  dispose() {
    super.dispose();
    let optionalEventsForEffects = getOptionalEventsForEffects(this._avatarStructure.renderManager);
    if (optionalEventsForEffects != null && this._renderReadyListener != null) {
      optionalEventsForEffects.removeEventListener?.("AVATAR_RENDER_READY", this._renderReadyListener);
    }
    this._map.clear();
    this._listeners.clear();
    this._pendingLibrariesByEffectId.clear();
    this._pendingDownloadQueue = [];
    this._currentDownloads = [];
    this._initDownloadBuffer = [];
    this._downloadShiftTimer.stop();
    this._mapAssetLoader = null;
  }
};
