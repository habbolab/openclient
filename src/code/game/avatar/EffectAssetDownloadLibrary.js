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
  constructor(libraryName, revision, downloadUrlBase, assets, downloadUrlTemplate) {
    super();
    this._state = EffectAssetDownloadLibrary.STATE_IDLE;
    this._assets = assets;
    this._name = String(libraryName);
    this._revision = String(revision);
    let swfName = `${this._name}.swf`;
    let coreFileProxy = getCoreFileProxy();
    this._downloadUrl = coreFileProxy?.localFileExists(swfName)
      ? coreFileProxy.localFilePath(swfName)
      : `${downloadUrlBase}${downloadUrlTemplate}`
          .replace("%libname%", this._name)
          .replace("%revision%", this._revision);
    if (this._assets.getAssetLibraryByUrl(`${this._name}.swf`) != null) {
      this._state = EffectAssetDownloadLibrary.STATE_READY;
    }
  }
  dispose() {
    super.dispose();
  }
  startDownloading() {
    this._state = EffectAssetDownloadLibrary.STATE_DOWNLOADING;
    let urlRequest = new URLRequest(this._downloadUrl);
    let libraryLoader = new LibraryLoader();
    this._assets.loadFromFile(libraryLoader, true);
    libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.onLoaderComplete);
    libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.onLoaderError);
    libraryLoader.load(urlRequest);
  }
  onLoaderError = __name((event) => {
    let errorEvent = event;
    Core.error(
      `Could not load effect asset library ${this._name} from URL ${this._downloadUrl} HTTP status ${errorEvent.status} bytes loaded ${errorEvent.bytesLoaded}/${errorEvent.bytesTotal}`,
      false,
      Core.ERROR_CATEGORY_DOWNLOAD_LIBRARY,
    );
  }, "onLoaderError");
  onLoaderComplete = __name((event) => {
    let target = event.target;
    target?.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.onLoaderComplete);
    target?.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.onLoaderError);
    let animation = target?.resource?.animation;
    if (animation instanceof Element) this._animation = xmlFactory(animation);
    else if (typeof animation == "string") this._animation = xmlFactory(animation);
    else if (typeof animation == "function") {
      let animationData = new animation();
      this._animation = xmlFactory(animationData.readUTFBytes(animationData.length));
    } else if (animation instanceof ByteArray) {
      this._animation = xmlFactory(animation.readUTFBytes(animation.length));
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
