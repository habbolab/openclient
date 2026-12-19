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
  _r8bdd52f43d133a;
  _r1cebab90c9ddcf;
  _rb45ab5d51360c8 = false;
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
  avatarImageReady() {
    this._rb45ab5d51360c8 = true;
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
    let o = a?.desktop?.roomSession?.roomId;
    let d = t !== this._r8bdd52f43d133a;
    if (r === this._name && s === this._style && o === this._r1cebab90c9ddcf && !d && !this._rb45ab5d51360c8) return;
    this._name = r;
    this._style = s;
    this._r8bdd52f43d133a = t;
    this._r1cebab90c9ddcf = o;
    this._rb45ab5d51360c8 = false;
    if (d && t) {
      let l = this._manager.avatarRenderManager_;
      let b = l.createFigureContainer(t);
      if (b != null && !l.isFigureReady(b)) {
        l.downloadFigure(b, this);
      }
    }
    let c = this._bubble.width;
    let f = s == null ? null : (a?.createNamePreviewBitmap(r, s, c) ?? null);
    this._bubble.bitmap = f;
    this._bubble.visible = f != null;
    this._border.visible = f == null && r.length > 0;
    if (f == null) {
      this._label.text = r;
      this._border.width = Math.min(c, Math.ceil(this._label.textWidth) + 14);
      this._border.x = (c - this._border.width) >> 1;
      this._label.width = this._border.width - 6;
    }
  }
};
