var AssetLoaderEventBroker = class AssetLoaderEventBroker extends EventDispatcherWrapper {
  static {
    __name(this, "AssetLoaderEventBroker");
  }
  static NONE = 0;
  static IO_ERROR = 1;
  static SECURITY_ERROR = 2;
  _status = 0;
  _retries = 0;
  _maxRetries = 2;
  _errorCode = AssetLoaderEventBroker.NONE;
  get errorCode() {
    return this._errorCode;
  }
  assetLoadEventHandler(event) {
    switch (event.type) {
      case FlashEvent.COMPLETE:
        this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this._status));
        break;
      case "unload":
        this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_UNLOAD, this._status));
        break;
      case FlashEvent.OPEN:
        this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_OPEN, this._status));
        break;
      case FlashProgressEvent.PROGRESS:
        this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_PROGRESS, this._status));
        break;
      case IOErrorEvent.IO_ERROR:
        this._errorCode = AssetLoaderEventBroker.IO_ERROR;
        if (!this.retry()) {
          this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this._status));
        }
        break;
      case SecurityErrorEvent.SECURITY_ERROR:
        this._errorCode = AssetLoaderEventBroker.SECURITY_ERROR;
        if (!this.retry()) {
          this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this._status));
        }
        break;
      default:
        break;
    }
  }
  retry() {
    return false;
  }
};
