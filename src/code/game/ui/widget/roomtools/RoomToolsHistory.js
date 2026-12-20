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
  populate(entries) {
    this.clearItems();
    let previousItem = null;
    for (let entry of entries) {
      let content = this._assets?.getAssetByName("room_tools_history_item_xml")?.content;
      let item = content != null ? this._windowManager?.buildFromXML(content) : null;
      if (!(item == null || this._window == null)) {
        this._window.addChild(item);
        item.findChildByName("room_name").caption = entry.roomName;
        item.y = previousItem != null ? previousItem.bottom + RoomToolsHistory.SPACING : RoomToolsHistory.PADDING;
        item.x = RoomToolsHistory.PADDING;
        item.id = entry.flatId;
        item.procedure = this.onClick;
        previousItem = item;
        this._items.push(item);
      }
    }
    if (this._window != null) {
      this._window.height =
        previousItem != null ? previousItem.bottom + 2 * RoomToolsHistory.PADDING : 2 * RoomToolsHistory.PADDING;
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
  onClick = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._handler?.goToPrivateRoom(target.id);
    }
  }, "onClick");
  clearItems() {
    for (let item of this._items) {
      item.procedure = null;
      item.dispose();
    }
    this._items.length = 0;
  }
};
