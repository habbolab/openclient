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
  constructor(navigator) {
    this._navigator = navigator;
    this._viewMode = ViewMode.getViewMode(ViewMode.HOTEL_VIEW_CODE);
  }
  set viewMode(viewMode) {
    this._viewMode = viewMode;
  }
  set rowEntryTemplate(rowEntryTemplate) {
    this._rowEntryTemplate = rowEntryTemplate;
  }
  set tileEntryTemplate(tileEntryTemplate) {
    this._tileEntryTemplate = tileEntryTemplate;
  }
  set tileContainerTemplate(tileContainerTemplate) {
    this._tileContainerTemplate = tileContainerTemplate;
  }
  get rowEntryTemplateHeight() {
    return this._rowEntryTemplate?.height ?? 0;
  }
  getNewRowElement(guestRoomData, t, r = -1) {
    if (!this._rowEntryTemplate) throw new Error("Row entry template must be set before rendering.");
    let a = this._rowEntryTemplate.clone();
    if (r !== -1) {
      a.width = r;
    }
    a.color = RoomEntryUtils.getModulatedBackgroundColor(t, a.color);
    this.updateCommonEntryElements(a, guestRoomData, false);
    this.requireChildWindow(a, "grouphome_icon").visible = guestRoomData.groupBadgeCode !== "";
    return a;
  }
  getNewTileElement(guestRoomData, t) {
    if (!this._tileEntryTemplate) throw new Error("Tile entry template must be set before rendering.");
    let r = this._tileEntryTemplate.clone();
    this.updateCommonEntryElements(r, guestRoomData, true);
    if (guestRoomData.groupBadgeCode !== "") {
      this.requireChildWindow(r, "room_group_badge").visible = true;
      this.requireChildWindow(r, "room_group_badge").widget.badgeId = guestRoomData.groupBadgeCode;
    }
    if (guestRoomData.officialRoomPicRef != null) {
      if (this._navigator.getBoolean("new.navigator.official.room.thumbnails.in.amazon")) {
        this.requireChildWindow(r, "room_pic_placeholder").assetUri =
          this._navigator.getProperty("navigator.thumbnail.url_base") + guestRoomData.officialRoomPicRef;
      } else {
        this.requireChildWindow(r, "room_pic_placeholder").assetUri =
          this._navigator.getProperty("image.library.url") + guestRoomData.officialRoomPicRef;
      }
    } else {
      this.requireChildWindow(r, "room_pic_placeholder").assetUri =
        this._navigator.getProperty("navigator.thumbnail.url_base") + guestRoomData.flatId + ".png";
    }
    return r;
  }
  getNewTileContainerElement() {
    if (!this._tileContainerTemplate) throw new Error("Tile container template must be set before rendering.");
    return this._tileContainerTemplate.clone();
  }
  updateCommonEntryElements(e, guestRoomData, r) {
    let a = this.requireChildWindow(e, "room_usercount");
    let s = this.requireChildWindow(e, "room_name");
    let o = this.requireChildWindow(e, "go_to_room_region");
    let d = this.requireChildWindow(e, "info_popup_click_region");
    a.caption = guestRoomData.userCount.toString();
    s.caption = ViewMode.isEventViewMode(this._viewMode) ? guestRoomData.roomAdName : guestRoomData.roomName;
    o.id = guestRoomData.flatId;
    o.addEventListener(WindowMouseEvent.CLICK, this.wrapCallback(this.onGoButtonClicked.bind(this)));
    o.addEventListener(
      WindowMouseEvent.OVER,
      this.wrapCallback(r ? this.onGoToRoomMouseOver.bind(this) : this.onGoToRoomRowMouseOver.bind(this)),
    );
    d.id = guestRoomData.flatId;
    d.addEventListener(WindowMouseEvent.CLICK, this.wrapCallback(this.onRoomInfoClick.bind(this)));
    d.addEventListener(WindowMouseEvent.OVER, this.wrapCallback(this.onRoomInfoMouseOver.bind(this)));
    this.requireChildWindow(e, "room_info_usercount_border").color = UserCountColorUtil.getUserCountColor(
      guestRoomData.userCount,
      guestRoomData.maxUserCount,
    );
    this.requireChildWindow(e, "doormode_icon").assetUri = RoomEntryUtils.getDoorModeIconAsset(guestRoomData.doorMode);
  }
  onGoButtonClicked(windowEvent) {
    let window = windowEvent.window;
    if (window != null) {
      this._navigator.goToRoom(window.id);
    }
  }
  onRoomInfoClick(event) {
    let window = event.window;
    if (window == null) return;
    let flashRectangle = new FlashRectangle();
    let guestRoom = this._navigator.currentResults?.findGuestRoom(window.id);
    window.getGlobalRectangle(flashRectangle);
    if (guestRoom) {
      this._navigator.view.showRoomInfoBubbleAt(
        guestRoom,
        flashRectangle.right,
        (flashRectangle.bottom - flashRectangle.top) / 2 + flashRectangle.top,
      );
    }
  }
  onRoomInfoMouseOver(event) {
    if (!this._navigator.view.isRoomInfoBubbleVisible) return;
    let window = event.window;
    if (window == null) return;
    let flashRectangle = new FlashRectangle();
    let guestRoom = this._navigator.currentResults?.findGuestRoom(window.id);
    window.getGlobalRectangle(flashRectangle);
    if (guestRoom) {
      this._navigator.view.showRoomInfoBubbleAt(
        guestRoom,
        flashRectangle.right,
        (flashRectangle.bottom - flashRectangle.top) / 2 + flashRectangle.top,
        true,
      );
    }
  }
  onGoToRoomMouseOver(windowEvent) {
    if (!this._navigator.view.isRoomInfoBubbleVisible) return;
    let window = windowEvent.window;
    if (window == null) return;
    let flashRectangle = new FlashRectangle();
    let guestRoom = this._navigator.currentResults?.findGuestRoom(window.id);
    window.getGlobalRectangle(flashRectangle);
    if (guestRoom) {
      this._navigator.view.showRoomInfoBubbleAt(
        guestRoom,
        flashRectangle.right - 6,
        (flashRectangle.bottom - flashRectangle.top) / 2 + flashRectangle.top + 56,
        true,
      );
    }
  }
  onGoToRoomRowMouseOver(event) {
    if (!this._navigator.view.isRoomInfoBubbleVisible) return;
    let window = event.window;
    if (window == null) return;
    let flashRectangle = new FlashRectangle();
    let guestRoom = this._navigator.currentResults?.findGuestRoom(window.id);
    window.getGlobalRectangle(flashRectangle);
    if (guestRoom) {
      this._navigator.view.showRoomInfoBubbleAt(
        guestRoom,
        flashRectangle.right + 20,
        (flashRectangle.bottom - flashRectangle.top) / 2 + flashRectangle.top,
        true,
      );
    }
  }
  requireChildWindow(e, t) {
    let childByName = e.findChildByName(t);
    if (childByName == null) throw new Error(`Missing room entry child window: ${t}`);
    return childByName;
  }
  wrapCallback(e) {
    return e;
  }
};
