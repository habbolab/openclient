var RelationshipStatusSelector = class {
  static {
    __name(this, "RelationshipStatusSelector");
  }
  _friendList;
  _window = null;
  _friendId = 0;
  _disposed = false;
  constructor(e) {
    this._friendList = e;
    this.createWindow();
  }
  dispose() {
    if (!this._disposed) {
      this.destroyWindow();
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  appearAt(e, t) {
    let r = new FlashPoint();
    e.getGlobalPosition(r);
    if (this._window != null) {
      this._window.x = r.x;
      this._window.y = r.y;
      this._window.visible = true;
      this._window.activate();
    }
  }
  disappear() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  set friendId(e) {
    this._friendId = e;
  }
  createWindow() {
    let t = this._friendList.assets.getAssetByName("relationship_chooser_xml")?.content;
    if (t == null) throw new Error("Missing relationship_chooser_xml asset.");
    this._window = this._friendList.windowManager.buildFromXML(t);
    if (this._window != null) {
      this._window.procedure = this.onWindowEvent.bind(this);
      this._window.visible = false;
    }
  }
  destroyWindow() {
    this._window?.dispose();
    this._window = null;
  }
  onWindowEvent(e, t) {
    if (this._window != null) {
      if (e.type === WindowMouseEvent.CLICK) {
        switch (t.name) {
          case "item_none":
            this._friendList.setRelationshipStatus(this._friendId, RelationshipStatusEnum.NONE);
            break;
          case "item_heart":
            this._friendList.setRelationshipStatus(this._friendId, RelationshipStatusEnum.HEART);
            break;
          case "item_smile":
            this._friendList.setRelationshipStatus(this._friendId, RelationshipStatusEnum.SMILE);
            break;
          case "item_bobba":
            this._friendList.setRelationshipStatus(this._friendId, RelationshipStatusEnum.BOBBA);
            break;
        }
        this._window.visible = false;
      }
      if (e.type === WindowEvent.WINDOW_EVENT_UNFOCUSED) {
        this._window.visible = false;
      }
    }
  }
};
