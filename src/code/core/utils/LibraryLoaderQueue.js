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
      for (let t of this._loaders) t.dispose();
      for (let t of this._queue) t.dispose();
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
  findLibraryLoaderByURL(t, r = true) {
    if (this.disposed) return null;
    let a = r ? (t.split("?")[0] ?? t) : t;
    for (let s of this._loaders) {
      let url = s.url ?? "";
      if ((r ? (url.split("?")[0] ?? url) : url) === a) return s;
    }
    return null;
  }
  next() {
    if (!this.disposed)
      for (; this._loaders.length < LibraryLoaderQueue.MAX_SIMULTANEOUS_DOWNLOADS && this._queue.length > 0;) {
        let t = this._queue.shift();
        this._loaders.push(t);
        t.resume();
      }
  }
  isUrlInQueue(t, r = true) {
    if (this.disposed) return false;
    let a = r ? (t.split("?")[0] ?? t) : t;
    for (let s of this._queue) {
      let url = s.url ?? "";
      if ((r ? (url.split("?")[0] ?? url) : url) === a) return true;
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
    let index2 = this._loaders.indexOf(libraryLoader);
    if (index2 >= 0) {
      this._loaders.splice(index2, 1);
    }
  }
  libraryLoadedHandler = __name((t) => {
    let target = t.target;
    if (target != null) {
      this.removeLoader(target);
    }
    this.next();
  }, "libraryLoadedHandler");
  loadProgressHandler = __name((t) => {
    this._debug;
  }, "loadProgressHandler");
  loaderDisposeHandler = __name((t) => {
    let target = t.target;
    if (target != null) {
      this.removeLoader(target);
    }
    this.next();
  }, "loaderDisposeHandler");
  loadErrorHandler = __name((t) => {
    let target = t.target;
    if (target != null) {
      this.removeLoader(target);
    }
    this.next();
  }, "loadErrorHandler");
};
