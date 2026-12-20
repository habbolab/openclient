var NameChangePreview = class {
  constructor(manager, window) {
    this._manager = manager;
    let childByName = window.findChildByName("avatar_room");
    let widget = WindowTypeGuards.isWidgetWindow(childByName) ? childByName.widget : null;
    this._room =
      widget && "roomPreviewer" in widget && widget.roomPreviewer instanceof RoomPreviewer
        ? widget.roomPreviewer
        : null;
    let childByName2 = window.findChildByName("chat_balloon");
    let childByName3 = window.findChildByName("preview_name");
    let nameBalloon = window.findChildByName("name_balloon");
    if (
      !WindowTypeGuards.isBitmapWrapperWindow(childByName2) ||
      !WindowTypeGuards.isTextWindow(childByName3) ||
      !nameBalloon
    )
      throw new Error("Missing name change preview controls");
    this._bubble = childByName2;
    this._bubble.disposesBitmap = true;
    this._border = nameBalloon;
    this._label = childByName3;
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
    let sessionData = this._manager.sessionData;
    let figure = sessionData?.figure;
    if (figure && this._room?.isRoomEngineReady) {
      if (figure !== this._figure) {
        this._room.addAvatarIntoRoom(figure, 0);
        this._room.updateAvatarDirection(4, 4);
        this._room.updateRoomWallsAndFloorVisibility(true, true);
        this._room.updateObjectRoom("301", "501", "1.2");
        this._figure = figure;
      }
      this._room.updatePreviewRoomView();
    }
    let name = this.name || sessionData?.userName || "";
    let roomUI = this._manager.roomUI;
    let currentChatStyle = roomUI?.currentChatStyle ?? null;
    let roomId = roomUI?.desktop?.roomSession?.roomId;
    let figureChanged = figure !== this._r8bdd52f43d133a;
    if (
      name === this._name &&
      currentChatStyle === this._style &&
      roomId === this._r1cebab90c9ddcf &&
      !figureChanged &&
      !this._rb45ab5d51360c8
    )
      return;
    this._name = name;
    this._style = currentChatStyle;
    this._r8bdd52f43d133a = figure;
    this._r1cebab90c9ddcf = roomId;
    this._rb45ab5d51360c8 = false;
    if (figureChanged && figure) {
      let avatarRenderManager_ = this._manager.avatarRenderManager_;
      let figureContainer = avatarRenderManager_.createFigureContainer(figure);
      if (figureContainer != null && !avatarRenderManager_.isFigureReady(figureContainer)) {
        avatarRenderManager_.downloadFigure(figureContainer, this);
      }
    }
    let width = this._bubble.width;
    let namePreviewBitmap =
      currentChatStyle == null ? null : (roomUI?.createNamePreviewBitmap(name, currentChatStyle, width) ?? null);
    this._bubble.bitmap = namePreviewBitmap;
    this._bubble.visible = namePreviewBitmap != null;
    this._border.visible = namePreviewBitmap == null && name.length > 0;
    if (namePreviewBitmap == null) {
      this._label.text = name;
      this._border.width = Math.min(width, Math.ceil(this._label.textWidth) + 14);
      this._border.x = (width - this._border.width) >> 1;
      this._label.width = this._border.width - 6;
    }
  }
};
