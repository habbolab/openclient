var EffectAssetDownloadLibrary = class EffectAssetDownloadLibrary extends EventDispatcherWrapper {
  static {
    __name(this, "EffectAssetDownloadLibrary");
  }
  static STATE_IDLE = 0;
  static STATE_DOWNLOADING = 1;
  static STATE_READY = 2;
  _state;
  _name;
  _revision;
  _downloadUrl;
  _assets;
  _animation = null;
  constructor(e, t, r, a, s) {
    super();
    this._state = EffectAssetDownloadLibrary.STATE_IDLE;
    this._assets = a;
    this._name = String(e);
    this._revision = String(t);
    let o = `${this._name}.swf`;
    let d = getCoreFileProxy();
    this._downloadUrl = d?.localFileExists(o)
      ? d.localFilePath(o)
      : `${r}${s}`.replace("%libname%", this._name).replace("%revision%", this._revision);
    if (this._assets.getAssetLibraryByUrl(`${this._name}.swf`) != null) {
      this._state = EffectAssetDownloadLibrary.STATE_READY;
    }
  }
  dispose() {
    super.dispose();
  }
  startDownloading() {
    this._state = EffectAssetDownloadLibrary.STATE_DOWNLOADING;
    let e = new URLRequest(this._downloadUrl);
    let t = new LibraryLoader();
    this._assets.loadFromFile(t, true);
    t.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.onLoaderComplete);
    t.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.onLoaderError);
    t.load(e);
  }
  onLoaderError = __name((e) => {
    let t = e;
    Core.error(
      `Could not load effect asset library ${this._name} from URL ${this._downloadUrl} HTTP status ${t.status} bytes loaded ${t.bytesLoaded}/${t.bytesTotal}`,
      false,
      Core.ERROR_CATEGORY_DOWNLOAD_LIBRARY,
    );
  }, "onLoaderError");
  onLoaderComplete = __name((e) => {
    let t = e.target;
    t?.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.onLoaderComplete);
    t?.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.onLoaderError);
    let r = t?.resource?.animation;
    if (r instanceof Element) this._animation = xmlFactory(r);
    else if (typeof r == "string") this._animation = xmlFactory(r);
    else if (typeof r == "function") {
      let a = new r();
      this._animation = xmlFactory(a.readUTFBytes(a.length));
    } else if (r instanceof ByteArray) {
      this._animation = xmlFactory(r.readUTFBytes(r.length));
    }
    this._state = EffectAssetDownloadLibrary.STATE_READY;
    this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
  }, "onLoaderComplete");
  get name() {
    return this._name;
  }
  get isReady() {
    return this._state === EffectAssetDownloadLibrary.STATE_READY;
  }
  get animation() {
    return this._animation;
  }
  toString() {
    return `${this._name}${this.isReady ? "[x]" : "[ ]"}`;
  }
};
