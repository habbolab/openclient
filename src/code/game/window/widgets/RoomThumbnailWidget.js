var RoomThumbnailWidget = class RoomThumbnailWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("room_thumbnail_xml")?.content,
    );
    this._thumbnail = this._widgetRoot?.findChildByName("room_thumbnail");
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
      if (this._widgetRoot != null) {
        this._widgetRoot.width = this._widgetWindow.width;
        this._widgetRoot.height = this._widgetWindow.height;
      }
    }
    this.reset();
  }
  static {
    __name(this, "RoomThumbnailWidget");
  }
  static TYPE = "room_thumbnail";
  static FLAT_ID_KEY = `${RoomThumbnailWidget.TYPE}:flat_id`;
  static FLAT_ID_DEFAULT = new PropertyStruct(RoomThumbnailWidget.FLAT_ID_KEY, 0, PropertyStruct.INT, false);
  static DEFAULT_THUMBNAIL_ASSET = "newnavigator_default_room";
  _disposed = false;
  _widgetRoot = null;
  _thumbnail = null;
  _flatId = Number(RoomThumbnailWidget.FLAT_ID_DEFAULT.value);
  reset() {
    this._flatId = Number(RoomThumbnailWidget.FLAT_ID_DEFAULT.value);
    if (this._thumbnail != null) {
      this._thumbnail.assetUri = RoomThumbnailWidget.DEFAULT_THUMBNAIL_ASSET;
      this._thumbnail.invalidate();
    }
  }
  get flatId() {
    return this._flatId;
  }
  set flatId(flatId) {
    this._flatId = Math.trunc(flatId);
  }
  get properties() {
    return this._disposed ? [] : [RoomThumbnailWidget.FLAT_ID_DEFAULT.withValue(this._flatId)];
  }
  set properties(properties) {
    for (let property of properties)
      if (property.key === RoomThumbnailWidget.FLAT_ID_KEY) {
        this.flatId = Number(property.value);
      }
  }
  dispose() {
    if (!this._disposed) {
      this._thumbnail = null;
      this._widgetRoot?.dispose();
      this._widgetRoot = null;
      if (this._widgetWindow != null) {
        this._widgetWindow.rootWindow = null;
        this._widgetWindow = null;
      }
      this._windowManager = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
};
