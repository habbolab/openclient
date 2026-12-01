var LibraryLoaderQueue = class LibraryLoaderQueue extends EventDispatcherWrapper {
  constructor(t = false) {
    super();
    this._debug = t;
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
  push(t) {
    if (!(this.disposed || this.isUrlInQueue(t.url ?? "") || this.findLibraryLoaderByURL(t.url ?? "") != null)) {
      if (t.paused) {
        this._queue.push(t);
      } else {
        this._loaders.push(t);
      }
      t.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.libraryLoadedHandler);
      t.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_PROGRESS, this.loadProgressHandler);
      t.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_DISPOSE, this.loaderDisposeHandler);
      t.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.loadErrorHandler);
      this.next();
    }
  }
  findLibraryLoaderByURL(t, r = true) {
    if (this.disposed) return null;
    let a = r ? (t.split("?")[0] ?? t) : t;
    for (let s of this._loaders) {
      let o = s.url ?? "";
      if ((r ? (o.split("?")[0] ?? o) : o) === a) return s;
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
      let o = s.url ?? "";
      if ((r ? (o.split("?")[0] ?? o) : o) === a) return true;
    }
    return false;
  }
  removeLoader(t) {
    t.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.libraryLoadedHandler);
    t.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_PROGRESS, this.loadProgressHandler);
    t.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_DISPOSE, this.loaderDisposeHandler);
    t.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.loadErrorHandler);
    let r = this._queue.indexOf(t);
    if (r >= 0) {
      this._queue.splice(r, 1);
    }
    let a = this._loaders.indexOf(t);
    if (a >= 0) {
      this._loaders.splice(a, 1);
    }
  }
  libraryLoadedHandler = __name((t) => {
    let r = t.target;
    if (r != null) {
      this.removeLoader(r);
    }
    this.next();
  }, "libraryLoadedHandler");
  loadProgressHandler = __name((t) => {
    this._debug;
  }, "loadProgressHandler");
  loaderDisposeHandler = __name((t) => {
    let r = t.target;
    if (r != null) {
      this.removeLoader(r);
    }
    this.next();
  }, "loaderDisposeHandler");
  loadErrorHandler = __name((t) => {
    let r = t.target;
    if (r != null) {
      this.removeLoader(r);
    }
    this.next();
  }, "loadErrorHandler");
};
