var NameChangePreview = class {
  constructor(e, t) {
    this._manager = e;
    let r = t.findChildByName("avatar_room");
    let a = WindowTypeGuards.isWidgetWindow(r) ? r.widget : null;
    this._room = a && "roomPreviewer" in a && a.roomPreviewer instanceof RoomPreviewer ? a.roomPreviewer : null;
    let s = t.findChildByName("chat_balloon");
    let o = t.findChildByName("preview_name");
    let d = t.findChildByName("name_balloon");
    if (!WindowTypeGuards.isBitmapWrapperWindow(s) || !WindowTypeGuards.isTextWindow(o) || !d)
      throw new Error("Missing name change preview controls");
    this._bubble = s;
    this._bubble.disposesBitmap = true;
    this._border = d;
    this._label = o;
    this._manager.registerUpdateReceiver(this, 1);
  }
  static {
    __name(this, "NameChangePreview");
  }
  _room;
  _bubble;
  _label;
  _border;
  _figure = "";
  _name = "";
  _style = null;
  _disposed = false;
  name = "";
  get disposed() {
    return this._disposed;
  }
  dispose() {
    this._disposed = true;
    this._manager.removeUpdateReceiver(this);
  }
  update() {
    let e = this._manager.sessionData;
    let t = e?.figure;
    if (t && this._room?.isRoomEngineReady) {
      if (t !== this._figure) {
        this._room.addAvatarIntoRoom(t, 0);
        this._room.updateAvatarDirection(4, 4);
        this._room.updateRoomWallsAndFloorVisibility(true, true);
        this._room.updateObjectRoom("301", "501", "1.2");
        this._figure = t;
      }
      this._room.updatePreviewRoomView();
    }
    let r = this.name || e?.userName || "";
    let a = this._manager.roomUI;
    let s = a?.currentChatStyle ?? null;
    if (r === this._name && s === this._style) return;
    this._name = r;
    this._style = s;
    let o = this._bubble.width;
    let d = s == null ? null : (a?.createNamePreviewBitmap(r, s, o) ?? null);
    this._bubble.bitmap = d;
    this._bubble.visible = d != null;
    this._border.visible = d == null && r.length > 0;
    if (d == null) {
      this._label.text = r;
      this._border.width = Math.min(o, Math.ceil(this._label.textWidth) + 14);
      this._border.x = (o - this._border.width) >> 1;
      this._label.width = this._border.width - 6;
    }
  }
};
