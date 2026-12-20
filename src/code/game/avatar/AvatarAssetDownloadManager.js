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
    let figuremap = this._assets.getAssetByName("figuremap");
    if (figuremap == null) {
      this._mapAssetLoader = this._assets.loadAssetFromFile("figuremap", urlRequest, "text/xml");
      this.addMapLoaderEventListeners();
    } else {
      let figureMapXml = toXmlElementForAvatarAssets(figuremap.content);
      this.loadFigureMapData(figureMapXml);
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
  onConfigurationError = __name((event) => {
    if (this.disposed) return;
    this._mapRetriesLeft--;
    if (this._mapRetriesLeft <= 0) {
      HabboWebTools.logEventLog(`Figuremap download error ${this._mapUrl}`);
      return;
    }
    let retryUrl = this._mapUrl.includes("?")
      ? `${this._mapUrl}&retry=${this._mapRetriesLeft}`
      : `${this._mapUrl}?retry=${this._mapRetriesLeft}`;
    this.removeMapLoaderEventListeners();
    this._mapAssetLoader = this._assets.loadAssetFromFile("figuremap", new URLRequest(retryUrl), "text/xml");
    this.addMapLoaderEventListeners();
  }, "onConfigurationError");
  onConfigurationComplete = __name((event) => {
    if (this.disposed) return;
    let target = event.target;
    let figureMapXml = toXmlElementForAvatarAssets(target?.assetLoader?.content);
    this.loadFigureMapData(figureMapXml);
  }, "onConfigurationComplete");
  loadFigureMapData(figureMapXml) {
    if (figureMapXml != null) {
      this.generateMap(figureMapXml);
      this.loadMandatoryLibs();
      this._mapReady = true;
      this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
    }
  }
  loadMandatoryLibs() {
    let mandatoryLibs = this._missingMandatoryLibs.slice();
    for (let libraryName of mandatoryLibs) {
      let library = this._libraries.get(libraryName);
      if (library != null) {
        library.isMandatory = true;
        this.addToQueue(library);
      }
    }
    this._downloadShiftTimer.start();
  }
  purgeInitDownloadBuffer = __name((event) => {
    for (let [figureContainer, avatarImage] of this._initDownloadBuffer)
      this.loadFigureSetData(figureContainer, avatarImage);
    this._initDownloadBuffer = [];
  }, "purgeInitDownloadBuffer");
  generateMap(figureMapXml) {
    for (let libElement of Array.from(figureMapXml.getElementsByTagName("lib"))) {
      let avatarAssetDownloadLibrary = new AvatarAssetDownloadLibrary(
        libElement.getAttribute("id") ?? "",
        libElement.getAttribute("revision") ?? "",
        this._libraryDownloadUrl,
        this._assets,
        this._libraryNameTemplate,
      );
      avatarAssetDownloadLibrary.addEventListener(FlashEvent.COMPLETE, this.libraryComplete);
      this._libraries.set(avatarAssetDownloadLibrary.libraryName, avatarAssetDownloadLibrary);
      for (let partElement of Array.from(libElement.getElementsByTagName("part"))) {
        let partKey = `${partElement.getAttribute("type") ?? ""}:${partElement.getAttribute("id") ?? ""}`;
        let libraries = this._librariesByFigurePart.get(partKey) ?? [];
        libraries.push(avatarAssetDownloadLibrary);
        this._librariesByFigurePart.set(partKey, libraries);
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
        let figureListeners = this._listeners.get(figureString) ?? [];
        figureListeners.push(unknownIHabboAvatar1);
        this._listeners.set(figureString, figureListeners);
      }
      this._incompleteFigures.set(figureString, libsToDownload);
      for (let library of libsToDownload) this.addToQueue(library);
      this._downloadShiftTimer.start();
    } else if (unknownIHabboAvatar1 != null && !unknownIHabboAvatar1.disposed) {
      unknownIHabboAvatar1.avatarImageReady(figureString);
    }
  }
  libraryComplete = __name((event) => {
    if (this.disposed) return;
    let target = event.target;
    if (target == null) return;
    let completedFigures = [];
    for (let [figureString, libraries] of this._incompleteFigures.entries())
      if (libraries.every((library) => library.isReady)) {
        completedFigures.push(figureString);
        for (let listener of this._listeners.get(figureString) ?? [])
          if (listener != null && !listener.disposed) {
            listener.avatarImageReady(figureString);
          }
        this._listeners.delete(figureString);
      }
    for (let figureString of completedFigures) this._incompleteFigures.delete(figureString);
    let index = this._missingMandatoryLibs.indexOf(target.libraryName);
    if (index !== -1) {
      this._missingMandatoryLibs.splice(index, 1);
      if (this._missingMandatoryLibs.length === 0 && this._manager != null && typeof this._manager == "object") {
        this._manager.onMandatoryLibrariesReady?.call(this._manager);
      }
    }
    this._currentDownloads = this._currentDownloads.filter((library) => library.libraryName !== target.libraryName);
    if (completedFigures.length > 0) {
      this.dispatchEvent(new LibraryLoadedEvent(AvatarAssetDownloadManager.LIBRARY_LOADED, target.libraryName));
    }
    this._downloadShiftTimer.start();
  }, "libraryComplete");
  isMissingMandatoryLibs() {
    return this._missingMandatoryLibs.length > 0;
  }
  getLibsToDownload(avatarFigureContainer) {
    let libsToDownload = [];
    let figureData = this._avatarStructure.figureData;
    if (figureData == null) return libsToDownload;
    for (let partTypeId of avatarFigureContainer.getPartTypeIds()) {
      let setType = figureData.getSetType(partTypeId);
      if (setType == null) continue;
      let partSetId = avatarFigureContainer.getPartSetId(partTypeId);
      let partSet = setType.getPartSet(partSetId);
      if (partSet != null)
        for (let part of partSet.parts) {
          let partKey = `${part.type}:${part.id}`;
          for (let library of this._librariesByFigurePart.get(partKey) ?? [])
            if (!library.isReady && !libsToDownload.includes(library)) {
              libsToDownload.push(library);
            }
        }
    }
    return libsToDownload;
  }
  processPending() {
    for (; this._pendingDownloadQueue.length > 0 && this._currentDownloads.length < this._maxConcurrentDownloads;) {
      let library = this._pendingDownloadQueue.shift();
      if (library != null) {
        this._currentDownloads.push(library);
        library.startDownloading();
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
  onNextDownloadTimeout = __name((event = null) => {
    this.processPending();
  }, "onNextDownloadTimeout");
  purge() {
    for (let library of this._libraries.values())
      if (library.isReady && !library.isMandatory) {
        library.purge();
      }
  }
};
