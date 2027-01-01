var LibraryLoader = class LibraryLoader extends EventDispatcherWrapper {
  constructor(loaderContext = null, paused = false, debug = false) {
    super();
    this._debug = debug;
    this._paused = paused;
  }
  static {
    __name(this, "LibraryLoader");
  }
  static DEFAULT_MAX_RETRIES = 5;
  static LIBRARY_LOADER_FINALIZE = "LIBRARY_LOADER_FINALIZE";
  static USE_DOWNLOAD_THROTTLING = true;
  static MAX_SIMULTANEOUS_DOWNLOADS = 6;
  static _bundleSource = createAssetBundleSource();
  static _queuedLoaders = [];
  static _activeLoaders = [];
  _status = 0;
  _rffcf2c5eb9c9d9 = LibraryLoader.DEFAULT_MAX_RETRIES;
  _request = null;
  _manifest = xmlFactory("");
  _resource = null;
  _name = "";
  _ready = false;
  _paused = false;
  _errorMsg = "";
  _debugMsg = "";
  _downloadStartTime = 0;
  _downloadEndTime = 0;
  _bytesLoaded = 0;
  _bytesTotal = 0;
  _abortController = null;
  _definitions = new Map();
  _domain = new ApplicationDomain(this._definitions);
  static setBundleSource(bundleSource) {
    LibraryLoader._bundleSource = bundleSource;
  }
  get url() {
    return this._request?.url ?? null;
  }
  get name() {
    return this._name;
  }
  get ready() {
    return this._ready;
  }
  get status() {
    return this._status;
  }
  get domain() {
    return this._domain;
  }
  get request() {
    return this._request;
  }
  get resource() {
    return this._resource;
  }
  get manifest() {
    return this._manifest;
  }
  get bytesTotal() {
    return this._bytesTotal;
  }
  get bytesLoaded() {
    return this._bytesLoaded;
  }
  get elapsedTime() {
    return this._ready ? this._downloadEndTime - this._downloadStartTime : Date.now() - this._downloadStartTime;
  }
  get paused() {
    return this._paused;
  }
  dispose() {
    if (!this.disposed) {
      this.dispatchEvent(
        new LibraryLoaderEvent(
          LibraryLoaderEvent.LIBRARY_LOADER_EVENT_DISPOSE,
          this._status,
          this.bytesTotal,
          this.bytesLoaded,
          this.elapsedTime,
        ),
      );
      this._abortController?.abort();
      this._abortController = null;
      this._request = null;
      this._resource = null;
      this._manifest = xmlFactory("");
      this._ready = false;
      this._definitions.clear();
      LibraryLoader.removeFromQueues(this);
      LibraryLoader.throttle();
      super.dispose();
    }
  }
  load(request, maxRetries = LibraryLoader.DEFAULT_MAX_RETRIES) {
    this._rffcf2c5eb9c9d9 = maxRetries;
    this._request = request;
    this._name = LibraryLoader.parseNameFromUrl(request.url ?? "");
    this._ready = false;
    this._status = 0;
    this._errorMsg = "";
    this._debugMsg = "";
    this._manifest = xmlFactory("");
    this._resource = null;
    this._definitions.clear();
    this._bytesLoaded = 0;
    this._bytesTotal = 0;
    if (!this._paused) {
      this._paused = true;
      this.resume();
    }
  }
  resume() {
    if (!(!this._paused || this.disposed || this._ready || this._request?.url == null)) {
      this._paused = false;
      this._downloadStartTime = Date.now();
      this._downloadEndTime = this._downloadStartTime;
      if (this.getPreloadedBundle() != null) {
        this.startBundleLoad();
        return;
      }
      LibraryLoader.queue(this);
    }
  }
  hasDefinition(definitionName) {
    return this._definitions.has(definitionName);
  }
  getDefinition(definitionName) {
    return this._definitions.get(definitionName) ?? null;
  }
  getLastDebugMessage() {
    return this._debugMsg;
  }
  getLastErrorMessage() {
    return this._errorMsg;
  }
  async loadBundle(signal) {
    if (this._request?.url == null) {
      this.failure("No library request URL was provided.");
      return;
    }
    try {
      let preloadedBundle =
        this.getPreloadedBundle() ??
        (await LibraryLoader._bundleSource.load({
          libraryName: this._name,
          sourceUrl: this._request.url,
          maxRetryCount: this._rffcf2c5eb9c9d9,
          signal,
        }));
      if (signal.aborted || this.disposed) return;
      this._manifest = xmlFactory(preloadedBundle.manifest);
      this._resource = createResourceClass(preloadedBundle);
      this._status = 200;
      this._ready = true;
      this._downloadEndTime = Date.now();
      this._bytesLoaded = preloadedBundle.manifest.length;
      this._bytesTotal = preloadedBundle.manifest.length;
      this._definitions.set(this._name, this._resource);
      this._definitions.set("manifest", this._manifest);
      for (let [definitionName, definition] of preloadedBundle.definitions)
        this._definitions.set(definitionName, definition);
      if (this._resource != null) {
        let resource = this._resource;
        for (let definitionName of Object.keys(resource))
          this._definitions.set(definitionName, resource[definitionName]);
      }
      this.debug(
        `Loaded asset library "${this._name}" from ${preloadedBundle.resolvedUrl} using ${preloadedBundle.sourceType}.`,
      );
      LibraryLoader.throttle();
      this.dispatchEvent(
        new LibraryLoaderEvent(
          LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE,
          this._status,
          this.bytesTotal,
          this.bytesLoaded,
          this.elapsedTime,
        ),
      );
      this.dispatchEvent(new FlashEvent(LibraryLoader.LIBRARY_LOADER_FINALIZE));
    } catch (error) {
      if (signal.aborted || this.disposed) return;
      this.failure(
        error instanceof Error
          ? error.message
          : `Failed to load asset library "${this._name}" from ${this._request.url ?? "unknown url"}.`,
      );
    }
  }
  getPreloadedBundle() {
    if (!true || this._request?.url == null) return null;
    let preloaded = PreloadedResourceRegistry.get(this._name) ?? PreloadedResourceRegistry.get(this._request.url);
    return isLoadedDefinitionBundle(preloaded)
      ? preloaded
      : typeof preloaded == "function"
        ? (preloaded.__habBundle ?? null)
        : null;
  }
  debug(debugMsg) {
    this._debugMsg = debugMsg;
    if (this._debug) {
      this.dispatchEvent(
        new LibraryLoaderEvent(
          LibraryLoaderEvent.LIBRARY_LOADER_EVENT_DEBUG,
          this._status,
          this.bytesTotal,
          this.bytesLoaded,
          this.elapsedTime,
        ),
      );
    }
  }
  failure(errorMsg) {
    // patch 060-quiet-asset-failures
    if (!this._ocRetried && !this.disposed && this._request?.url != null) {
      this._ocRetried = true;
      this._abortController = null;
      LibraryLoader.removeFromQueues(this);
      LibraryLoader.throttle();
      setTimeout(() => {
        if (!this.disposed) this.load(this._request);
      }, 2000);
      return;
    }
    // end patch 060-quiet-asset-failures
    this._errorMsg = errorMsg;
    this._ready = false;
    this._downloadEndTime = Date.now();
    this._abortController = null;
    LibraryLoader.removeFromQueues(this);
    LibraryLoader.throttle();
    this.dispatchEvent(
      new LibraryLoaderEvent(
        LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR,
        this._status,
        this.bytesTotal,
        this.bytesLoaded,
        this.elapsedTime,
      ),
    );
    this.dispatchEvent(new FlashEvent(LibraryLoader.LIBRARY_LOADER_FINALIZE));
  }
  static parseNameFromUrl(url) {
    let [path] = url.split("?");
    let separatorIndex = Math.max(path.lastIndexOf("/"), path.lastIndexOf("\\"));
    let fileName = separatorIndex >= 0 ? path.slice(separatorIndex + 1) : path;
    let dotIndex = fileName.lastIndexOf(".");
    return dotIndex >= 0 ? fileName.slice(0, dotIndex) : fileName;
  }
  startBundleLoad() {
    if (!(this.disposed || this._ready || this._request?.url == null)) {
      this._abortController?.abort();
      this._abortController = new AbortController();
      this.dispatchEvent(
        new LibraryLoaderEvent(
          LibraryLoaderEvent.LIBRARY_LOADER_EVENT_PROGRESS,
          this._status,
          this.bytesTotal,
          this.bytesLoaded,
          this.elapsedTime,
        ),
      );
      this.loadBundle(this._abortController.signal);
    }
  }
  static queue(libraryLoader) {
    if (LibraryLoader.USE_DOWNLOAD_THROTTLING) {
      if (!LibraryLoader._queuedLoaders.includes(libraryLoader)) {
        LibraryLoader._queuedLoaders.push(libraryLoader);
      }
      LibraryLoader.throttle();
      return;
    }
    libraryLoader.startBundleLoad();
  }
  static throttle() {
    if (LibraryLoader.USE_DOWNLOAD_THROTTLING) {
      for (let i = LibraryLoader._activeLoaders.length - 1; i >= 0; i--) {
        let activeLoader = LibraryLoader._activeLoaders[i];
        if (activeLoader.ready || activeLoader.disposed) {
          LibraryLoader._activeLoaders.splice(i, 1);
        }
      }
      for (
        ;
        LibraryLoader._activeLoaders.length < LibraryLoader.MAX_SIMULTANEOUS_DOWNLOADS &&
        LibraryLoader._queuedLoaders.length > 0;
      ) {
        let queuedLoader = LibraryLoader._queuedLoaders.shift() ?? null;
        if (!(queuedLoader == null || queuedLoader.ready || queuedLoader.disposed)) {
          LibraryLoader._activeLoaders.push(queuedLoader);
          queuedLoader.startBundleLoad();
        }
      }
    }
  }
  static removeFromQueues(libraryLoader) {
    let index = LibraryLoader._queuedLoaders.indexOf(libraryLoader);
    if (index >= 0) {
      LibraryLoader._queuedLoaders.splice(index, 1);
    }
    let activeIndex = LibraryLoader._activeLoaders.indexOf(libraryLoader);
    if (activeIndex >= 0) {
      LibraryLoader._activeLoaders.splice(activeIndex, 1);
    }
  }
};
