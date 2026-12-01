var LibraryLoader = class LibraryLoader extends EventDispatcherWrapper {
  constructor(r = null, t = false, i = false) {
    super();
    this._debug = i;
    this._paused = t;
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
  static setBundleSource(r) {
    LibraryLoader._bundleSource = r;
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
  load(r, t = LibraryLoader.DEFAULT_MAX_RETRIES) {
    this._request = r;
    this._name = LibraryLoader.parseNameFromUrl(r.url ?? "");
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
  hasDefinition(r) {
    return this._definitions.has(r);
  }
  getDefinition(r) {
    return this._definitions.get(r) ?? null;
  }
  getLastDebugMessage() {
    return this._debugMsg;
  }
  getLastErrorMessage() {
    return this._errorMsg;
  }
  async loadBundle(r) {
    if (this._request?.url == null) {
      this.failure("No library request URL was provided.");
      return;
    }
    try {
      let i =
        this.getPreloadedBundle() ??
        (await LibraryLoader._bundleSource.load({ libraryName: this._name, sourceUrl: this._request.url, signal: r }));
      if (r.aborted || this.disposed) return;
      this._manifest = xmlFactory(i.manifest);
      this._resource = createResourceClass(i);
      this._status = 200;
      this._ready = true;
      this._downloadEndTime = Date.now();
      this._bytesLoaded = i.manifest.length;
      this._bytesTotal = i.manifest.length;
      this._definitions.set(this._name, this._resource);
      this._definitions.set("manifest", this._manifest);
      for (let [s, o] of i.definitions) this._definitions.set(s, o);
      if (this._resource != null) {
        let s = this._resource;
        for (let o of Object.keys(s)) this._definitions.set(o, s[o]);
      }
      this.debug(`Loaded asset library "${this._name}" from ${i.resolvedUrl} using ${i.sourceType}.`);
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
    } catch (t) {
      if (r.aborted || this.disposed) return;
      this.failure(
        t instanceof Error
          ? t.message
          : `Failed to load asset library "${this._name}" from ${this._request.url ?? "unknown url"}.`,
      );
    }
  }
  getPreloadedBundle() {
    if (!true || this._request?.url == null) return null;
    let r = PreloadedResourceRegistry.get(this._name) ?? PreloadedResourceRegistry.get(this._request.url);
    return isLoadedDefinitionBundle(r) ? r : typeof r == "function" ? (r.__habBundle ?? null) : null;
  }
  debug(r) {
    this._debugMsg = r;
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
  failure(r) {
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
    this._errorMsg = r;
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
  static parseNameFromUrl(r) {
    let [t] = r.split("?");
    let i = Math.max(t.lastIndexOf("/"), t.lastIndexOf("\\"));
    let s = i >= 0 ? t.slice(i + 1) : t;
    let o = s.lastIndexOf(".");
    return o >= 0 ? s.slice(0, o) : s;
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
  static queue(r) {
    if (LibraryLoader.USE_DOWNLOAD_THROTTLING) {
      if (!LibraryLoader._queuedLoaders.includes(r)) {
        LibraryLoader._queuedLoaders.push(r);
      }
      LibraryLoader.throttle();
      return;
    }
    r.startBundleLoad();
  }
  static throttle() {
    if (LibraryLoader.USE_DOWNLOAD_THROTTLING) {
      for (let r = LibraryLoader._activeLoaders.length - 1; r >= 0; r--) {
        let t = LibraryLoader._activeLoaders[r];
        if (t.ready || t.disposed) {
          LibraryLoader._activeLoaders.splice(r, 1);
        }
      }
      for (
        ;
        LibraryLoader._activeLoaders.length < LibraryLoader.MAX_SIMULTANEOUS_DOWNLOADS &&
        LibraryLoader._queuedLoaders.length > 0;
      ) {
        let r = LibraryLoader._queuedLoaders.shift() ?? null;
        if (!(r == null || r.ready || r.disposed)) {
          LibraryLoader._activeLoaders.push(r);
          r.startBundleLoad();
        }
      }
    }
  }
  static removeFromQueues(r) {
    let t = LibraryLoader._queuedLoaders.indexOf(r);
    if (t >= 0) {
      LibraryLoader._queuedLoaders.splice(t, 1);
    }
    let i = LibraryLoader._activeLoaders.indexOf(r);
    if (i >= 0) {
      LibraryLoader._activeLoaders.splice(i, 1);
    }
  }
};
