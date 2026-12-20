var LibraryLoaderQueue = class LibraryLoaderQueue extends EventDispatcherWrapper {
  constructor(debug = false) {
    super();
    this._debug = debug;
  }
  static {
    __name(this, "LibraryLoaderQueue");
  }
  static MAX_SIMULTANEOUS_DOWNLOADS = 4;
  _queue = [];
  _loaders = [];
  get length() {
    return this._queue.length + this._loaders.length;
  }
  dispose() {
    if (!this.disposed) {
      for (let loader of this._loaders) loader.dispose();
      for (let queuedLoader of this._queue) queuedLoader.dispose();
      this._loaders = [];
      this._queue = [];
      super.dispose();
    }
  }
  push(libraryLoader) {
    if (!(
      this.disposed ||
      this.isUrlInQueue(libraryLoader.url ?? "") ||
      this.findLibraryLoaderByURL(libraryLoader.url ?? "") != null
    )) {
      if (libraryLoader.paused) {
        this._queue.push(libraryLoader);
      } else {
        this._loaders.push(libraryLoader);
      }
      libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.libraryLoadedHandler);
      libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_PROGRESS, this.loadProgressHandler);
      libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_DISPOSE, this.loaderDisposeHandler);
      libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.loadErrorHandler);
      this.next();
    }
  }
  findLibraryLoaderByURL(libraryUrl, ignoreQuery = true) {
    if (this.disposed) return null;
    let normalizedUrl = ignoreQuery ? (libraryUrl.split("?")[0] ?? libraryUrl) : libraryUrl;
    for (let libraryLoader of this._loaders) {
      let url = libraryLoader.url ?? "";
      if ((ignoreQuery ? (url.split("?")[0] ?? url) : url) === normalizedUrl) return libraryLoader;
    }
    return null;
  }
  next() {
    if (!this.disposed)
      for (; this._loaders.length < LibraryLoaderQueue.MAX_SIMULTANEOUS_DOWNLOADS && this._queue.length > 0;) {
        let libraryLoader = this._queue.shift();
        this._loaders.push(libraryLoader);
        libraryLoader.resume();
      }
  }
  isUrlInQueue(libraryUrl, ignoreQuery = true) {
    if (this.disposed) return false;
    let normalizedUrl = ignoreQuery ? (libraryUrl.split("?")[0] ?? libraryUrl) : libraryUrl;
    for (let libraryLoader of this._queue) {
      let url = libraryLoader.url ?? "";
      if ((ignoreQuery ? (url.split("?")[0] ?? url) : url) === normalizedUrl) return true;
    }
    return false;
  }
  removeLoader(libraryLoader) {
    libraryLoader.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.libraryLoadedHandler);
    libraryLoader.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_PROGRESS, this.loadProgressHandler);
    libraryLoader.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_DISPOSE, this.loaderDisposeHandler);
    libraryLoader.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.loadErrorHandler);
    let index = this._queue.indexOf(libraryLoader);
    if (index >= 0) {
      this._queue.splice(index, 1);
    }
    let loaderIndex = this._loaders.indexOf(libraryLoader);
    if (loaderIndex >= 0) {
      this._loaders.splice(loaderIndex, 1);
    }
  }
  libraryLoadedHandler = __name((event) => {
    let target = event.target;
    if (target != null) {
      this.removeLoader(target);
    }
    this.next();
  }, "libraryLoadedHandler");
  loadProgressHandler = __name((event) => {
    this._debug;
  }, "loadProgressHandler");
  loaderDisposeHandler = __name((event) => {
    let target = event.target;
    if (target != null) {
      this.removeLoader(target);
    }
    this.next();
  }, "loaderDisposeHandler");
  loadErrorHandler = __name((event) => {
    let target = event.target;
    if (target != null) {
      this.removeLoader(target);
    }
    this.next();
  }, "loadErrorHandler");
};
