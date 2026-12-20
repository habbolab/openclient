var RoomUserCountWidget = class {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("room_usercount_xml")?.content,
    );
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
    }
    if (this._widgetRoot != null && this._widgetWindow != null) {
      this._widgetRoot.width = this._widgetWindow.width;
      this._widgetRoot.height = this._widgetWindow.height;
    }
  }
  static {
    __name(this, "RoomUserCountWidget");
  }
  static TYPE = "room_user_count";
  _disposed = false;
  _widgetRoot = null;
  set userCount(userCount) {
    let roomUsercount = this._widgetRoot?.findChildByName("room_usercount");
    if (roomUsercount != null) {
      roomUsercount.caption = `${Math.max(0, Math.trunc(userCount))}`;
    }
  }
  get properties() {
    return [];
  }
  set properties(properties) {}
  dispose() {
    if (!this._disposed) {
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
