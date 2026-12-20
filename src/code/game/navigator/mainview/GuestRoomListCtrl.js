var GuestRoomListCtrl = class {
  constructor(navigator, extraEntryWidth, showRoomNumbers) {
    this._navigator = navigator;
    this._extraEntryWidth = extraEntryWidth;
    this._showRoomNumbers = showRoomNumbers;
    this._roomPopupCtrl = new RoomPopupCtrl(this._navigator, 5, -5);
    this._userCountRenderer = new UserCountRenderer(this._navigator);
  }
  static {
    __name(this, "GuestRoomListCtrl");
  }
  _content = null;
  _list = null;
  _roomPopupCtrl;
  _scrollV = null;
  _userCountRenderer;
  onRowMouseMove = __name((event) => {
    this.onMouseMove(event);
  }, "onRowMouseMove");
  onRowMouseOver = __name((event) => {
    this.onMouseOver(event);
  }, "onRowMouseOver");
  onRowMouseOut = __name((event) => {
    this.onMouseOut(event);
  }, "onRowMouseOut");
  onRowMouseClick = __name((event) => {
    this.onMouseClick(event);
  }, "onRowMouseClick");
  _hilitedRow = null;
  _lastMouseStageX = 0;
  _fastHorizontalMove = false;
  dispose() {
    this._roomPopupCtrl.dispose();
    this._userCountRenderer.dispose();
    this._navigator = null;
  }
  set content(content) {
    this._content = content;
    this._list = this._content?.findChildByName("item_list");
    this._scrollV = this._content?.findChildByName("scroller");
    if (content == null) {
      this._roomPopupCtrl.closePopup();
    }
  }
  get content() {
    return this._content;
  }
  refresh() {
    if (this._list == null || this._content == null) return;
    let rooms = this.getRooms();
    let visibleEntryCount = this.getVisibleEntryCount();
    this._list.autoArrangeItems = false;
    for (let index = 0; ; index++)
      if (index < rooms.length) this.refreshEntry(true, index, rooms[index]);
      else if (this.refreshEntry(false, index, null)) break;
    this._list.autoArrangeItems = true;
    if (this._scrollV != null && this.getVisibleEntryCount() !== visibleEntryCount) {
      this._scrollV.scrollV = 0;
    }
    let childByName = this._content.findChildByName("no_rooms_found");
    if (childByName != null) {
      childByName.visible = rooms.length < 1;
    }
  }
  getRooms() {
    return this._navigator?.data?.guestRoomSearchResults?.rooms ?? [];
  }
  beforeEnterRoom(index) {}
  get roomPopupCtrl() {
    return this._roomPopupCtrl;
  }
  get navigator() {
    return this._navigator;
  }
  getListEntry(index) {
    let xmlWindow = this._navigator?.getXmlWindow("grs_guest_room_details_phase_one");
    if (xmlWindow == null) throw new Error("Failed to build guest room list entry");
    xmlWindow.background = true;
    xmlWindow.id = index;
    xmlWindow.addEventListener(WindowMouseEvent.MOVE, this.onRowMouseMove);
    xmlWindow.addEventListener(WindowMouseEvent.OVER, this.onRowMouseOver);
    xmlWindow.addEventListener(WindowMouseEvent.OUT, this.onRowMouseOut);
    xmlWindow.addEventListener(WindowMouseEvent.CLICK, this.onRowMouseClick);
    xmlWindow.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
    xmlWindow.setParamFlag(HabboWindowParam.RELATIVE_HORIZONTAL_SCALE_STRECH, true);
    xmlWindow.color = this.getBgColor(index);
    if (this._showRoomNumbers) {
      let childByName = xmlWindow.findChildByName("roomname");
      if (childByName != null) {
        childByName.x += 20;
        childByName.width -= 20;
      }
    }
    return xmlWindow;
  }
  getBgColor(index) {
    return index % 2 !== 0 ? 4294967295 : 4292797682;
  }
  refreshEntryDetails(entry, guestRoomData) {
    entry.visible = true;
    NavigatorUtil.hideChildren(entry);
    this.refreshFavouriteIcon(entry, guestRoomData);
    let groupIconName =
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_CLOSED ||
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_PASSWORD ||
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_INVISIBLE
        ? "group_base_icon"
        : "group_base_icon_no_doormode";
    this._navigator?.refreshButton(entry, groupIconName, guestRoomData.habboGroupId > 0, null, 0, "group_base_icon");
    this._navigator?.refreshButton(entry, "home", this.isHome(guestRoomData), null, 0);
    this._navigator?.refreshButton(
      entry,
      "doormode_doorbell_small",
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_CLOSED,
      null,
      0,
    );
    this._navigator?.refreshButton(
      entry,
      "doormode_password_small",
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_PASSWORD,
      null,
      0,
    );
    this._navigator?.refreshButton(
      entry,
      "doormode_invisible_small",
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_INVISIBLE,
      null,
      0,
    );
    if (this._showRoomNumbers) {
      let childByName = entry.findChildByName("room_number");
      if (childByName != null) {
        childByName.visible = true;
        childByName.caption = `${entry.id + 1}.`;
      }
    }
    this.refreshRoomName(entry, guestRoomData);
    this._userCountRenderer.refreshUserCount(
      guestRoomData.maxUserCount,
      entry,
      guestRoomData.userCount,
      "${navigator.usercounttooltip.users}",
      308,
      2,
    );
    entry.name = `guestroom_${guestRoomData.ownerName}_${guestRoomData.roomName}`;
  }
  onMouseMove(windowEvent) {
    this.checkFastHorizontalMove(windowEvent);
  }
  onMouseOver(windowEvent) {
    let target = windowEvent.target;
    if (target == null || (this._roomPopupCtrl.visible && this._fastHorizontalMove)) return;
    this.hilite(target);
    let room = this.getRoomAt(target.id);
    if (room != null) {
      this._roomPopupCtrl.room = room;
      this._roomPopupCtrl.showPopup(target);
    }
  }
  onMouseOut(windowEvent) {
    let target = windowEvent.target;
    if (target != null) {
      if (!NavigatorUtil.containsMouse(target)) {
        target.color = this.getBgColor(target.id);
        this._roomPopupCtrl.closePopup();
      }
    }
  }
  onMouseClick(windowEvent) {
    let target = windowEvent.target;
    if (target == null || this._navigator == null) return;
    let room = this.getRoomAt(target.id);
    if (room != null) {
      if (room.ownerName !== this._navigator.sessionData.userName) {
        if (room.habboGroupId !== 0) {
          this._navigator.goToPrivateRoom(room.flatId);
          return;
        }
        let mouseEvent = windowEvent;
        let flashPoint = new FlashPoint(mouseEvent.stageX, mouseEvent.stageY);
        switch (room.doorMode) {
          case RoomSettingsFlatInfo.DOORMODE_PASSWORD:
            this._navigator.passwordInput?.show(room, flashPoint);
            return;
          case RoomSettingsFlatInfo.DOORMODE_CLOSED:
            this._navigator.doorbell?.show(room, flashPoint);
            return;
        }
      }
      this.beforeEnterRoom(target.id);
      this._navigator.goToRoom(room.flatId, true, "", target.id);
      this._roomPopupCtrl.hideInstantly();
    }
  }
  getVisibleEntryCount() {
    if (this._list == null) return 0;
    let count = 0;
    for (let i = 0; i < this._list.numListItems; i++)
      if (this._list.getListItemAt(i)?.visible) {
        count++;
      }
    return count;
  }
  refreshEntry(show, index, guestRoomData) {
    if (this._list == null) return true;
    let entry = this._list.getListItemAt(index);
    let created = false;
    if (entry == null) {
      if (!show) return true;
      entry = this.getListEntry(index);
      this._list.addListItem(entry);
      created = true;
    }
    entry.id = index;
    NavigatorUtil.hideChildren(entry);
    if (show && guestRoomData != null) {
      this.refreshEntryDetails(entry, guestRoomData);
      entry.visible = true;
      entry.height = 17;
    } else {
      entry.height = 0;
      entry.visible = false;
    }
    if (created) {
      entry.width += this._extraEntryWidth;
      this.stretchNewEntryIfNeeded(entry);
    }
    return false;
  }
  stretchNewEntryIfNeeded(entry) {
    let childByName = this._content?.findChildByName("scroller");
    if (!(childByName == null || childByName.visible)) {
      entry.width += 22;
    }
  }
  refreshRoomName(entry, guestRoomData) {
    let childByName = entry.getChildByName("roomname");
    if (childByName == null) return;
    childByName.visible = true;
    let visible =
      entry.findChildByName("home")?.visible ||
      entry.findChildByName("favourite")?.visible ||
      entry.findChildByName("make_favourite")?.visible;
    NavigatorUtil.cutTextToWidth(
      childByName,
      guestRoomData.roomName,
      visible ? childByName.width - 20 : childByName.width,
    );
  }
  getRoomAt(index) {
    return this.getRooms()[index] ?? null;
  }
  refreshFavouriteIcon(entry, guestRoomData) {
    let isFavourite = this._navigator?.data.isRoomFavourite(guestRoomData.flatId) ?? false;
    let isHome = this.isHome(guestRoomData);
    this.refreshRegion(entry, "make_favourite", !isFavourite && !isHome, this.onAddFavouriteClick);
    this.refreshRegion(entry, "favourite", isFavourite && !isHome, this.onRemoveFavouriteClick);
  }
  isHome(guestRoomData) {
    return guestRoomData.flatId === (this._navigator?.data.homeRoomId ?? -1);
  }
  refreshRegion(entry, regionName, show, callback) {
    let childByName = entry.findChildByName(regionName);
    if (childByName != null) {
      if (show) {
        childByName.addEventListener(WindowMouseEvent.CLICK, callback);
        childByName.visible = true;
        this._navigator?.refreshButton(childByName, regionName, show, null, 0);
      } else {
        childByName.visible = false;
        if (childByName.hasEventListener(WindowMouseEvent.CLICK)) {
          childByName.removeEventListener(WindowMouseEvent.CLICK, callback);
        }
      }
    }
  }
  onRemoveFavouriteClick = __name((event) => {
    let target = event.target;
    let room = target?.parent == null ? null : this.getRoomAt(target.parent.id);
    if (room != null) {
      this._navigator?.send(new DeleteFavouriteRoomMessageComposer(room.flatId));
    }
  }, "onRemoveFavouriteClick");
  onAddFavouriteClick = __name((event) => {
    let target = event.target;
    let room = target?.parent == null ? null : this.getRoomAt(target.parent.id);
    if (room != null) {
      this._navigator?.send(new AddFavouriteRoomMessageComposer(room.flatId));
    }
  }, "onAddFavouriteClick");
  hilite(hilitedRow) {
    if (this._hilitedRow != null && !this._hilitedRow.disposed) {
      this._hilitedRow.color = this.getBgColor(this._hilitedRow.id);
    }
    this._hilitedRow = hilitedRow;
    hilitedRow.color = 4288861930;
  }
  checkFastHorizontalMove(windowEvent) {
    let mouseEvent = windowEvent;
    let deltaX = Math.abs(this._lastMouseStageX - mouseEvent.stageX);
    this._lastMouseStageX = mouseEvent.stageX;
    this._fastHorizontalMove = deltaX > 2;
  }
};
