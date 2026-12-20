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
  getNewRowElement(guestRoomData, backgroundColor, width = -1) {
    if (!this._rowEntryTemplate) throw new Error("Row entry template must be set before rendering.");
    let element = this._rowEntryTemplate.clone();
    if (width !== -1) {
      element.width = width;
    }
    element.color = RoomEntryUtils.getModulatedBackgroundColor(backgroundColor, element.color);
    this.updateCommonEntryElements(element, guestRoomData, false);
    this.requireChildWindow(element, "grouphome_icon").visible = guestRoomData.groupBadgeCode !== "";
    return element;
  }
  getNewTileElement(guestRoomData, t) {
    if (!this._tileEntryTemplate) throw new Error("Tile entry template must be set before rendering.");
    let element = this._tileEntryTemplate.clone();
    this.updateCommonEntryElements(element, guestRoomData, true);
    if (guestRoomData.groupBadgeCode !== "") {
      this.requireChildWindow(element, "room_group_badge").visible = true;
      this.requireChildWindow(element, "room_group_badge").widget.badgeId = guestRoomData.groupBadgeCode;
    }
    if (guestRoomData.officialRoomPicRef != null) {
      if (this._navigator.getBoolean("new.navigator.official.room.thumbnails.in.amazon")) {
        this.requireChildWindow(element, "room_pic_placeholder").assetUri =
          this._navigator.getProperty("navigator.thumbnail.url_base") + guestRoomData.officialRoomPicRef;
      } else {
        this.requireChildWindow(element, "room_pic_placeholder").assetUri =
          this._navigator.getProperty("image.library.url") + guestRoomData.officialRoomPicRef;
      }
    } else {
      this.requireChildWindow(element, "room_pic_placeholder").assetUri =
        this._navigator.getProperty("navigator.thumbnail.url_base") + guestRoomData.flatId + ".png";
    }
    return element;
  }
  getNewTileContainerElement() {
    if (!this._tileContainerTemplate) throw new Error("Tile container template must be set before rendering.");
    return this._tileContainerTemplate.clone();
  }
  updateCommonEntryElements(element, guestRoomData, isTile) {
    let userCountWindow = this.requireChildWindow(element, "room_usercount");
    let roomNameWindow = this.requireChildWindow(element, "room_name");
    let goToRoomRegion = this.requireChildWindow(element, "go_to_room_region");
    let infoClickRegion = this.requireChildWindow(element, "info_popup_click_region");
    userCountWindow.caption = guestRoomData.userCount.toString();
    roomNameWindow.caption = ViewMode.isEventViewMode(this._viewMode)
      ? guestRoomData.roomAdName
      : guestRoomData.roomName;
    goToRoomRegion.id = guestRoomData.flatId;
    goToRoomRegion.addEventListener(WindowMouseEvent.CLICK, this.wrapCallback(this.onGoButtonClicked.bind(this)));
    goToRoomRegion.addEventListener(
      WindowMouseEvent.OVER,
      this.wrapCallback(isTile ? this.onGoToRoomMouseOver.bind(this) : this.onGoToRoomRowMouseOver.bind(this)),
    );
    infoClickRegion.id = guestRoomData.flatId;
    infoClickRegion.addEventListener(WindowMouseEvent.CLICK, this.wrapCallback(this.onRoomInfoClick.bind(this)));
    infoClickRegion.addEventListener(WindowMouseEvent.OVER, this.wrapCallback(this.onRoomInfoMouseOver.bind(this)));
    this.requireChildWindow(element, "room_info_usercount_border").color = UserCountColorUtil.getUserCountColor(
      guestRoomData.userCount,
      guestRoomData.maxUserCount,
    );
    this.requireChildWindow(element, "doormode_icon").assetUri = RoomEntryUtils.getDoorModeIconAsset(
      guestRoomData.doorMode,
    );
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
  requireChildWindow(parent, name) {
    let childByName = parent.findChildByName(name);
    if (childByName == null) throw new Error(`Missing room entry child window: ${name}`);
    return childByName;
  }
  wrapCallback(callback) {
    return callback;
  }
};
