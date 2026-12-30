var countdownJoinOffset = 49;
var PicnicNotificationItem = class extends HabboNotificationItem {
  constructor(owner, controller, styleMap, stop, roomId) {
    super(
      stop.city,
      new HabboNotificationItemStyle(
        styleMap,
        null,
        null,
        false,
        null,
        { [NotificationExtraDataKey.STAY]: true },
        "picnic",
      ),
      controller,
    );
    this._owner = owner;
    this._stop = stop;
    this._roomId = roomId;
  }
  static {
    __name(this, "PicnicNotificationItem");
  }
  _secondsLeft_ = -1;
  _isInRoom_ = null;
  static upcoming(notifications, picnicTime) {
    if (notifications.disabled || (notifications.sessionDataManager?.userId ?? 0) <= 0) return null;
    let property = notifications.getProperty("environment.id");
    let stop = findActiveStop(picnicTime, property);
    if (!stop || stop.start <= picnicTime || stop.start - picnicTime > 3e5) return null;
    let roomId = getPicnicRoomId(property);
    return roomId ? { stop, roomId } : null;
  }
  prepare(window) {
    let border = window.findChildByName("border");
    let cancelLinkRegion = border.findChildByName("cancel_link_region");
    cancelLinkRegion.tags.push("slide_notification_away");
    cancelLinkRegion.visible = true;
    let duckWindow = border.context.create(
      "duck",
      "",
      WindowType.WINDOW_TYPE_BITMAP_WRAPPER,
      0,
      WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT,
      new FlashRectangle(8, 8, 20, 18),
      null,
      border,
      0,
    );
    duckWindow.disposesBitmap = true;
    duckWindow.bitmap = this.createDuckBitmap();
    let description = border.findChildByName("desc");
    description.wordWrap = false;
    description.underline = false;
    description.bold = true;
    description.x = 33;
    description.text = this._stop.city;
    let countdown = description.clone();
    countdown.name = "countdown";
    border.addChild(countdown);
    countdown.textColor = 16767857;
    let joinLabel = description.clone();
    joinLabel.name = "join";
    border.addChild(joinLabel);
    joinLabel.underline = true;
    joinLabel.textColor = 12247545;
    joinLabel.x = Math.max(86, description.right + 4) + countdownJoinOffset;
    this.refresh(window);
  }
  updateJoinLabel(window) {
    let join = window.findChildByName("join");
    let localization = this._owner.localization?.getLocalization("wiredlink.visit_room", "Visit") ?? "Visit";
    if (join.text === localization) return;
    let right = window.right;
    join.text = localization;
    window.width = Math.max(192, join.right + 26);
    window.x = right - window.width;
    window.findChildByName("border").width = window.width;
    window.findChildByName("cancel_link_region").x = window.width - 18;
  }
  refresh(window) {
    let picnicTime = this._owner.sessionDataManager?.picnicTime;
    if (picnicTime == null) return false;
    let secondsLeft = Math.ceil((this._stop.start - picnicTime) / 1e3);
    if (secondsLeft <= 0 || secondsLeft > 3e5 / 1e3 || this._owner.disabled) return false;
    let isInRoom = this._owner.roomSessionManager?.getSession(this._roomId)?.roomId === this._roomId;
    if (this._isInRoom_ !== isInRoom || (!isInRoom && this._secondsLeft_ !== secondsLeft)) {
      this.updateJoinLabel(window);
    }
    if (this._isInRoom_ !== isInRoom) {
      this._isInRoom_ = isInRoom;
      this.style.internalLink = isInRoom ? null : "navigator/goto/" + this._roomId;
      let join = window.findChildByName("join");
      join.visible = !isInRoom;
      window.findChildByName("countdown").x = isInRoom ? window.width - 73 : join.x - countdownJoinOffset;
    }
    if (this._secondsLeft_ !== secondsLeft) {
      this._secondsLeft_ = secondsLeft;
      let countdownText = [Math.floor(secondsLeft / 60), secondsLeft % 60]
        .map((part) => String(part).padStart(2, "0"))
        .join(":");
      window.findChildByName("countdown").caption = countdownText;
    }
    return true;
  }
  createDuckBitmap() {
    let bitmapData = new BitmapData(20, 18, true, 0);
    let palette = { h: 4294967174, l: 4294958656, e: 4278915110, b: 4294930998, y: 4294953508, o: 4293756452 };
    let rows = [
      "     hh",
      "    llll",
      "    llle",
      "    llllbb",
      "h   llll",
      "hyyhhlll",
      " yyyyyyy",
      " yyyyyyy",
      "  ooooo",
    ];
    for (let [rowIndex, row] of rows.entries())
      for (let [columnIndex, pixelKey] of [...row].entries())
        if (pixelKey !== " ") {
          bitmapData.fillRect(new FlashRectangle(columnIndex * 2, rowIndex * 2, 2, 2), palette[pixelKey]);
        }
    return bitmapData;
  }
};
