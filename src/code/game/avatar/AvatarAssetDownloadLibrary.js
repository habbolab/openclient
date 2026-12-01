var AvatarAssetDownloadLibrary = class AvatarAssetDownloadLibrary extends EventDispatcherWrapper {
  static {
    __name(this, "AvatarAssetDownloadLibrary");
  }
  static STATE_IDLE = 0;
  static STATE_DOWNLOADING = 1;
  static STATE_READY = 2;
  _state;
  _libraryName;
  _revision;
  _downloadUrl;
  _assets;
  _isMandatory = false;
  constructor(e, t, r, a, s) {
    super();
    this._state = AvatarAssetDownloadLibrary.STATE_IDLE;
    this._assets = a;
    this._libraryName = String(e);
    this._revision = String(t);
    this._downloadUrl = `${r}${s}`.replace("%libname%", this._libraryName).replace("%revision%", this._revision);
    if (this._assets.getAssetLibraryByUrl(`${this._libraryName}.swf`) != null) {
      this._state = AvatarAssetDownloadLibrary.STATE_READY;
    }
  }
  dispose() {
    super.dispose();
  }
  startDownloading() {
    this._state = AvatarAssetDownloadLibrary.STATE_DOWNLOADING;
    let e = new URLRequest(this._downloadUrl);
    let t = new LibraryLoader();
    this._assets.loadFromFile(t, true);
    t.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.onLoaderComplete);
    t.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.onLoaderError);
    t.load(e);
  }
  onLoaderError = __name((e) => {
    this._state = AvatarAssetDownloadLibrary.STATE_READY;
    let t = e.target;
    t?.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.onLoaderComplete);
    t?.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.onLoaderError);
    let r = e;
    Core.error(
      `Could not load avatar asset library ${this._libraryName} from URL ${this._downloadUrl} HTTP status ${r.status} bytes loaded ${r.bytesLoaded}/${r.bytesTotal}`,
      false,
      Core.ERROR_CATEGORY_DOWNLOAD_LIBRARY,
    );
    this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
  }, "onLoaderError");
  onLoaderComplete = __name((e) => {
    let t = e.target;
    t?.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.onLoaderComplete);
    t?.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.onLoaderError);
    this._state = AvatarAssetDownloadLibrary.STATE_READY;
    this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
  }, "onLoaderComplete");
  get libraryName() {
    return this._libraryName;
  }
  get isReady() {
    return this._state === AvatarAssetDownloadLibrary.STATE_READY;
  }
  purge() {
    let e = this._assets;
    let t = e.getAssetLibraryByUrl(this._downloadUrl);
    if (t != null) {
      e.removeAssetLibrary(t);
      t.dispose();
      this._state = AvatarAssetDownloadLibrary.STATE_IDLE;
    }
  }
  get isMandatory() {
    return this._isMandatory;
  }
  set isMandatory(e) {
    this._isMandatory = e;
  }
  toString() {
    return `${this._libraryName}${this.isReady ? "[x]" : "[ ]"}`;
  }
};
