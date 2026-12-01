var RoomEntryElementFactory = class {
  static {
    __name(this, "RoomEntryElementFactory");
  }
  static TILES_PER_CONTAINER = 3;
  _navigator;
  _rowEntryTemplate = null;
  _tileEntryTemplate = null;
  _tileContainerTemplate = null;
  _viewMode;
  constructor(e) {
    this._navigator = e;
    this._viewMode = ViewMode.getViewMode(ViewMode.HOTEL_VIEW_CODE);
  }
  set viewMode(e) {
    this._viewMode = e;
  }
  set rowEntryTemplate(e) {
    this._rowEntryTemplate = e;
  }
  set tileEntryTemplate(e) {
    this._tileEntryTemplate = e;
  }
  set tileContainerTemplate(e) {
    this._tileContainerTemplate = e;
  }
  get rowEntryTemplateHeight() {
    return this._rowEntryTemplate?.height ?? 0;
  }
  getNewRowElement(e, t, r = -1) {
    if (!this._rowEntryTemplate) throw new Error("Row entry template must be set before rendering.");
    let a = this._rowEntryTemplate.clone();
    if (r !== -1) {
      a.width = r;
    }
    a.color = RoomEntryUtils.getModulatedBackgroundColor(t, a.color);
    this.updateCommonEntryElements(a, e, false);
    this.requireChildWindow(a, "grouphome_icon").visible = e.groupBadgeCode !== "";
    return a;
  }
  getNewTileElement(e, t) {
    if (!this._tileEntryTemplate) throw new Error("Tile entry template must be set before rendering.");
    let r = this._tileEntryTemplate.clone();
    this.updateCommonEntryElements(r, e, true);
    if (e.groupBadgeCode !== "") {
      this.requireChildWindow(r, "room_group_badge").visible = true;
      this.requireChildWindow(r, "room_group_badge").widget.badgeId = e.groupBadgeCode;
    }
    if (e.officialRoomPicRef != null) {
      if (this._navigator.getBoolean("new.navigator.official.room.thumbnails.in.amazon")) {
        this.requireChildWindow(r, "room_pic_placeholder").assetUri =
          this._navigator.getProperty("navigator.thumbnail.url_base") + e.officialRoomPicRef;
      } else {
        this.requireChildWindow(r, "room_pic_placeholder").assetUri =
          this._navigator.getProperty("image.library.url") + e.officialRoomPicRef;
      }
    } else {
      this.requireChildWindow(r, "room_pic_placeholder").assetUri =
        this._navigator.getProperty("navigator.thumbnail.url_base") + e.flatId + ".png";
    }
    return r;
  }
  getNewTileContainerElement() {
    if (!this._tileContainerTemplate) throw new Error("Tile container template must be set before rendering.");
    return this._tileContainerTemplate.clone();
  }
  updateCommonEntryElements(e, t, r) {
    let a = this.requireChildWindow(e, "room_usercount");
    let s = this.requireChildWindow(e, "room_name");
    let o = this.requireChildWindow(e, "go_to_room_region");
    let d = this.requireChildWindow(e, "info_popup_click_region");
    a.caption = t.userCount.toString();
    s.caption = ViewMode.isEventViewMode(this._viewMode) ? t.roomAdName : t.roomName;
    o.id = t.flatId;
    o.addEventListener(WindowMouseEvent.CLICK, this.wrapCallback(this.onGoButtonClicked.bind(this)));
    o.addEventListener(
      WindowMouseEvent.OVER,
      this.wrapCallback(r ? this.onGoToRoomMouseOver.bind(this) : this.onGoToRoomRowMouseOver.bind(this)),
    );
    d.id = t.flatId;
    d.addEventListener(WindowMouseEvent.CLICK, this.wrapCallback(this.onRoomInfoClick.bind(this)));
    d.addEventListener(WindowMouseEvent.OVER, this.wrapCallback(this.onRoomInfoMouseOver.bind(this)));
    this.requireChildWindow(e, "room_info_usercount_border").color = UserCountColorUtil.getUserCountColor(
      t.userCount,
      t.maxUserCount,
    );
    this.requireChildWindow(e, "doormode_icon").assetUri = RoomEntryUtils.getDoorModeIconAsset(t.doorMode);
  }
  onGoButtonClicked(e) {
    let t = e.window;
    if (t != null) {
      this._navigator.goToRoom(t.id);
    }
  }
  onRoomInfoClick(e) {
    let t = e.window;
    if (t == null) return;
    let r = new FlashRectangle();
    let a = this._navigator.currentResults?.findGuestRoom(t.id);
    t.getGlobalRectangle(r);
    if (a) {
      this._navigator.view.showRoomInfoBubbleAt(a, r.right, (r.bottom - r.top) / 2 + r.top);
    }
  }
  onRoomInfoMouseOver(e) {
    if (!this._navigator.view.isRoomInfoBubbleVisible) return;
    let t = e.window;
    if (t == null) return;
    let r = new FlashRectangle();
    let a = this._navigator.currentResults?.findGuestRoom(t.id);
    t.getGlobalRectangle(r);
    if (a) {
      this._navigator.view.showRoomInfoBubbleAt(a, r.right, (r.bottom - r.top) / 2 + r.top, true);
    }
  }
  onGoToRoomMouseOver(e) {
    if (!this._navigator.view.isRoomInfoBubbleVisible) return;
    let t = e.window;
    if (t == null) return;
    let r = new FlashRectangle();
    let a = this._navigator.currentResults?.findGuestRoom(t.id);
    t.getGlobalRectangle(r);
    if (a) {
      this._navigator.view.showRoomInfoBubbleAt(a, r.right - 6, (r.bottom - r.top) / 2 + r.top + 56, true);
    }
  }
  onGoToRoomRowMouseOver(e) {
    if (!this._navigator.view.isRoomInfoBubbleVisible) return;
    let t = e.window;
    if (t == null) return;
    let r = new FlashRectangle();
    let a = this._navigator.currentResults?.findGuestRoom(t.id);
    t.getGlobalRectangle(r);
    if (a) {
      this._navigator.view.showRoomInfoBubbleAt(a, r.right + 20, (r.bottom - r.top) / 2 + r.top, true);
    }
  }
  requireChildWindow(e, t) {
    let r = e.findChildByName(t);
    if (r == null) throw new Error(`Missing room entry child window: ${t}`);
    return r;
  }
  wrapCallback(e) {
    return e;
  }
};
