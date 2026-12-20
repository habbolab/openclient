var RoomToolsHistory = class RoomToolsHistory {
  constructor(windowManager, assets, handler) {
    this._windowManager = windowManager;
    this._assets = assets;
    this._handler = handler;
    let content = this._assets?.getAssetByName("room_tools_history_xml")?.content;
    this._window = content != null ? this._windowManager?.buildFromXML(content) : null;
  }
  static {
    __name(this, "RoomToolsHistory");
  }
  static PADDING = 5;
  static SPACING = 2;
  _window;
  _items = [];
  populate(e) {
    this.clearItems();
    let t = null;
    for (let r of e) {
      let content = this._assets?.getAssetByName("room_tools_history_item_xml")?.content;
      let s = content != null ? this._windowManager?.buildFromXML(content) : null;
      if (!(s == null || this._window == null)) {
        this._window.addChild(s);
        s.findChildByName("room_name").caption = r.roomName;
        s.y = t != null ? t.bottom + RoomToolsHistory.SPACING : RoomToolsHistory.PADDING;
        s.x = RoomToolsHistory.PADDING;
        s.id = r.flatId;
        s.procedure = this.onClick;
        t = s;
        this._items.push(s);
      }
    }
    if (this._window != null) {
      this._window.height = t != null ? t.bottom + 2 * RoomToolsHistory.PADDING : 2 * RoomToolsHistory.PADDING;
    }
  }
  dispose() {
    this.clearItems();
    this._items = [];
    this._windowManager = null;
    this._handler = null;
    this._assets = null;
    this._window?.dispose();
    this._window = null;
  }
  get window() {
    return this._window;
  }
  onClick = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._handler?.goToPrivateRoom(t.id);
    }
  }, "onClick");
  clearItems() {
    for (let e of this._items) {
      e.procedure = null;
      e.dispose();
    }
    this._items.length = 0;
  }
};
