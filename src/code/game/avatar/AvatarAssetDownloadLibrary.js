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
  constructor(libraryName, revision, downloadUrlBase, assets, downloadUrlTemplate) {
    super();
    this._state = AvatarAssetDownloadLibrary.STATE_IDLE;
    this._assets = assets;
    this._libraryName = String(libraryName);
    this._revision = String(revision);
    this._downloadUrl = `${downloadUrlBase}${downloadUrlTemplate}`
      .replace("%libname%", this._libraryName)
      .replace("%revision%", this._revision);
    if (this._assets.getAssetLibraryByUrl(`${this._libraryName}.swf`) != null) {
      this._state = AvatarAssetDownloadLibrary.STATE_READY;
    }
  }
  dispose() {
    super.dispose();
  }
  startDownloading() {
    this._state = AvatarAssetDownloadLibrary.STATE_DOWNLOADING;
    let urlRequest = new URLRequest(this._downloadUrl);
    let libraryLoader = new LibraryLoader();
    this._assets.loadFromFile(libraryLoader, true);
    libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.onLoaderComplete);
    libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.onLoaderError);
    libraryLoader.load(urlRequest);
  }
  onLoaderError = __name((event) => {
    this._state = AvatarAssetDownloadLibrary.STATE_READY;
    let target = event.target;
    target?.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.onLoaderComplete);
    target?.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.onLoaderError);
    let errorEvent = event;
    Core.error(
      `Could not load avatar asset library ${this._libraryName} from URL ${this._downloadUrl} HTTP status ${errorEvent.status} bytes loaded ${errorEvent.bytesLoaded}/${errorEvent.bytesTotal}`,
      false,
      Core.ERROR_CATEGORY_DOWNLOAD_LIBRARY,
    );
    this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
  }, "onLoaderError");
  onLoaderComplete = __name((event) => {
    let target = event.target;
    target?.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.onLoaderComplete);
    target?.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.onLoaderError);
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
    let assets = this._assets;
    let assetLibraryByUrl = assets.getAssetLibraryByUrl(this._downloadUrl);
    if (assetLibraryByUrl != null) {
      assets.removeAssetLibrary(assetLibraryByUrl);
      assetLibraryByUrl.dispose();
      this._state = AvatarAssetDownloadLibrary.STATE_IDLE;
    }
  }
  get isMandatory() {
    return this._isMandatory;
  }
  set isMandatory(isMandatory) {
    this._isMandatory = isMandatory;
  }
  toString() {
    return `${this._libraryName}${this.isReady ? "[x]" : "[ ]"}`;
  }
};
