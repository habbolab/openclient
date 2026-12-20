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
    let effectmap = this._assets.getAssetByName("effectmap");
    if (effectmap == null) {
      this._mapAssetLoader = this._assets.loadAssetFromFile("effectmap", urlRequest, "text/xml");
      this.addMapLoaderEventListeners();
    } else {
      let effectMapAsset = effectmap;
      this.loadEffectMapData(toXmlElementForEffectAssets(effectMapAsset.content));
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
    for (let effectId of this._missingMandatoryLibs.slice())
      for (let library of this._map.get(effectId) ?? []) this.addToQueue(library);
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
  onConfigurationComplete = __name((event) => {
    if (this.disposed) return;
    let target = event.target;
    this.loadEffectMapData(toXmlElementForEffectAssets(target?.assetLoader?.content));
  }, "onConfigurationComplete");
  onConfigurationError = __name((event) => {
    if (this.disposed) return;
    this._mapRetriesLeft--;
    if (this._mapRetriesLeft <= 0) {
      HabboWebTools.logEventLog(`Effect download error ${this._mapUrl}`);
      return;
    }
    let retryUrl = this._mapUrl.includes("?")
      ? `${this._mapUrl}&retry=${this._mapRetriesLeft}`
      : `${this._mapUrl}?retry=${this._mapRetriesLeft}`;
    this.removeMapLoaderEventListeners();
    this._mapAssetLoader = this._assets.loadAssetFromFile("effectmap", new URLRequest(retryUrl), "text/xml");
    this.addMapLoaderEventListeners();
  }, "onConfigurationError");
  loadEffectMapData(effectMapElement) {
    if (effectMapElement != null) {
      this.generateMap(effectMapElement);
      this.loadMandatoryLibs();
      this._mapReady = true;
      this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
    }
  }
  generateMap(effectMapElement) {
    for (let effectElement of Array.from(effectMapElement.getElementsByTagName("effect"))) {
      let effectAssetDownloadLibrary = new EffectAssetDownloadLibrary(
        effectElement.getAttribute("lib") ?? "",
        "0",
        this._libraryDownloadUrl,
        this._assets,
        this._libraryNameTemplate,
      );
      effectAssetDownloadLibrary.addEventListener(FlashEvent.COMPLETE, this.libraryComplete);
      let attribute = effectElement.getAttribute("id") ?? "";
      let libraries = this._map.get(attribute) ?? [];
      libraries.push(effectAssetDownloadLibrary);
      this._map.set(attribute, libraries);
    }
  }
  libraryComplete = __name((event) => {
    if (this.disposed) return;
    let target = event.target;
    if (target == null) return;
    let animationElement = target.animation?.toDomElement();
    if (animationElement != null) {
      this._avatarStructure.registerAnimation(animationElement);
    }
    let readyEffectIds = [];
    for (let [effectId, libraries] of this._pendingLibrariesByEffectId.entries())
      if (libraries.every((library) => library.isReady)) {
        readyEffectIds.push(effectId);
        for (let listener of this._listeners.get(effectId) ?? [])
          if (listener != null && !listener.disposed) {
            listener.avatarEffectReady(Number.parseInt(effectId, 10));
          }
        this._listeners.delete(effectId);
      }
    for (let effectId of readyEffectIds) this._pendingLibrariesByEffectId.delete(effectId);
    this._currentDownloads = this._currentDownloads.filter((library) => library.name !== target.name);
    if (readyEffectIds.length > 0) {
      this.dispatchEvent(new LibraryLoadedEvent(EffectAssetDownloadManager.LIBRARY_LOADED, target.name));
    }
    this._downloadShiftTimer.start();
  }, "libraryComplete");
  isReady(effectId) {
    return !this._mapReady || !readIsReadyFlagForEffects(this._avatarStructure.renderManager)
      ? false
      : this.getLibsToDownload(effectId).length === 0;
  }
  loadEffectData(effectId, listener) {
    if (!this._mapReady || !readIsReadyFlagForEffects(this._avatarStructure.renderManager)) {
      this._initDownloadBuffer.push([effectId, listener]);
      return;
    }
    let libsToDownload = this.getLibsToDownload(effectId);
    if (libsToDownload.length > 0) {
      if (listener != null && !listener.disposed) {
        let effectListeners = this._listeners.get(String(effectId)) ?? [];
        effectListeners.push(listener);
        this._listeners.set(String(effectId), effectListeners);
      }
      this._pendingLibrariesByEffectId.set(String(effectId), libsToDownload);
      for (let library of libsToDownload) this.addToQueue(library);
    } else if (listener != null && !listener.disposed) {
      listener.avatarEffectReady(effectId);
    }
  }
  getLibsToDownload(effectId) {
    let libraries = [];
    for (let library of this._map.get(String(effectId)) ?? [])
      if (!library.isReady && !libraries.includes(library)) {
        libraries.push(library);
      }
    return libraries;
  }
  processPending() {
    for (
      ;
      this._pendingDownloadQueue.length > 0 &&
      this._currentDownloads.length < EffectAssetDownloadManager.MAX_SIMULTANEOUS_DOWNLOADS;
    ) {
      let library = this._pendingDownloadQueue.shift();
      if (library != null) {
        library.startDownloading();
        this._currentDownloads.push(library);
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
  onNextDownloadTimeout = __name((event = null) => {
    this.processPending();
  }, "onNextDownloadTimeout");
  purgeInitDownloadBuffer = __name((event) => {
    for (let [effectId, listener] of this._initDownloadBuffer) this.loadEffectData(effectId, listener);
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
