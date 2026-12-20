var AssetLoaderEvent = class AssetLoaderEvent extends FlashEvent {
  constructor(type, status) {
    super(type, false, false);
    this.status = status;
  }
  static {
    __name(this, "AssetLoaderEvent");
  }
  static ASSET_LOADER_EVENT_COMPLETE = "AssetLoaderEventComplete";
  static ASSET_LOADER_EVENT_PROGRESS = "AssetLoaderEventProgress";
  static ASSET_LOADER_EVENT_UNLOAD = "AssetLoaderEventUnload";
  static ASSET_LOADER_EVENT_STATUS = "AssetLoaderEventStatus";
  static ASSET_LOADER_EVENT_ERROR = "AssetLoaderEventError";
  static ASSET_LOADER_EVENT_OPEN = "AssetLoaderEventOpen";
  clone() {
    return new AssetLoaderEvent(this.type, this.status);
  }
  toString() {
    return `AssetLoaderEvent(type=${this.type}, status=${this.status})`;
  }
};
