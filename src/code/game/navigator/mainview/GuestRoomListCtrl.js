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
  onRowMouseMove = __name((e) => {
    this.onMouseMove(e);
  }, "onRowMouseMove");
  onRowMouseOver = __name((e) => {
    this.onMouseOver(e);
  }, "onRowMouseOver");
  onRowMouseOut = __name((e) => {
    this.onMouseOut(e);
  }, "onRowMouseOut");
  onRowMouseClick = __name((e) => {
    this.onMouseClick(e);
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
    for (let a = 0; ; a++)
      if (a < rooms.length) this.refreshEntry(true, a, rooms[a]);
      else if (this.refreshEntry(false, a, null)) break;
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
  beforeEnterRoom(e) {}
  get roomPopupCtrl() {
    return this._roomPopupCtrl;
  }
  get navigator() {
    return this._navigator;
  }
  getListEntry(e) {
    let xmlWindow = this._navigator?.getXmlWindow("grs_guest_room_details_phase_one");
    if (xmlWindow == null) throw new Error("Failed to build guest room list entry");
    xmlWindow.background = true;
    xmlWindow.id = e;
    xmlWindow.addEventListener(WindowMouseEvent.MOVE, this.onRowMouseMove);
    xmlWindow.addEventListener(WindowMouseEvent.OVER, this.onRowMouseOver);
    xmlWindow.addEventListener(WindowMouseEvent.OUT, this.onRowMouseOut);
    xmlWindow.addEventListener(WindowMouseEvent.CLICK, this.onRowMouseClick);
    xmlWindow.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
    xmlWindow.setParamFlag(HabboWindowParam.RELATIVE_HORIZONTAL_SCALE_STRECH, true);
    xmlWindow.color = this.getBgColor(e);
    if (this._showRoomNumbers) {
      let childByName = xmlWindow.findChildByName("roomname");
      if (childByName != null) {
        childByName.x += 20;
        childByName.width -= 20;
      }
    }
    return xmlWindow;
  }
  getBgColor(e) {
    return e % 2 !== 0 ? 4294967295 : 4292797682;
  }
  refreshEntryDetails(e, guestRoomData) {
    e.visible = true;
    NavigatorUtil.hideChildren(e);
    this.refreshFavouriteIcon(e, guestRoomData);
    let r =
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_CLOSED ||
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_PASSWORD ||
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_INVISIBLE
        ? "group_base_icon"
        : "group_base_icon_no_doormode";
    this._navigator?.refreshButton(e, r, guestRoomData.habboGroupId > 0, null, 0, "group_base_icon");
    this._navigator?.refreshButton(e, "home", this.isHome(guestRoomData), null, 0);
    this._navigator?.refreshButton(
      e,
      "doormode_doorbell_small",
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_CLOSED,
      null,
      0,
    );
    this._navigator?.refreshButton(
      e,
      "doormode_password_small",
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_PASSWORD,
      null,
      0,
    );
    this._navigator?.refreshButton(
      e,
      "doormode_invisible_small",
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_INVISIBLE,
      null,
      0,
    );
    if (this._showRoomNumbers) {
      let childByName = e.findChildByName("room_number");
      if (childByName != null) {
        childByName.visible = true;
        childByName.caption = `${e.id + 1}.`;
      }
    }
    this.refreshRoomName(e, guestRoomData);
    this._userCountRenderer.refreshUserCount(
      guestRoomData.maxUserCount,
      e,
      guestRoomData.userCount,
      "${navigator.usercounttooltip.users}",
      308,
      2,
    );
    e.name = `guestroom_${guestRoomData.ownerName}_${guestRoomData.roomName}`;
  }
  onMouseMove(windowEvent) {
    this.checkFastHorizontalMove(windowEvent);
  }
  onMouseOver(windowEvent) {
    let target = windowEvent.target;
    if (target == null || (this._roomPopupCtrl.visible && this._fastHorizontalMove)) return;
    this.hilite(target);
    let r = this.getRoomAt(target.id);
    if (r != null) {
      this._roomPopupCtrl.room = r;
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
    let r = this.getRoomAt(target.id);
    if (r != null) {
      if (r.ownerName !== this._navigator.sessionData.userName) {
        if (r.habboGroupId !== 0) {
          this._navigator.goToPrivateRoom(r.flatId);
          return;
        }
        let a = windowEvent;
        let flashPoint = new FlashPoint(a.stageX, a.stageY);
        switch (r.doorMode) {
          case RoomSettingsFlatInfo.DOORMODE_PASSWORD:
            this._navigator.passwordInput?.show(r, flashPoint);
            return;
          case RoomSettingsFlatInfo.DOORMODE_CLOSED:
            this._navigator.doorbell?.show(r, flashPoint);
            return;
        }
      }
      this.beforeEnterRoom(target.id);
      this._navigator.goToRoom(r.flatId, true, "", target.id);
      this._roomPopupCtrl.hideInstantly();
    }
  }
  getVisibleEntryCount() {
    if (this._list == null) return 0;
    let e = 0;
    for (let i = 0; i < this._list.numListItems; i++)
      if (this._list.getListItemAt(i)?.visible) {
        e++;
      }
    return e;
  }
  refreshEntry(e, t, guestRoomData) {
    if (this._list == null) return true;
    let a = this._list.getListItemAt(t);
    let s = false;
    if (a == null) {
      if (!e) return true;
      a = this.getListEntry(t);
      this._list.addListItem(a);
      s = true;
    }
    a.id = t;
    NavigatorUtil.hideChildren(a);
    if (e && guestRoomData != null) {
      this.refreshEntryDetails(a, guestRoomData);
      a.visible = true;
      a.height = 17;
    } else {
      a.height = 0;
      a.visible = false;
    }
    if (s) {
      a.width += this._extraEntryWidth;
      this.stretchNewEntryIfNeeded(a);
    }
    return false;
  }
  stretchNewEntryIfNeeded(e) {
    let childByName = this._content?.findChildByName("scroller");
    if (!(childByName == null || childByName.visible)) {
      e.width += 22;
    }
  }
  refreshRoomName(e, guestRoomData) {
    let childByName = e.getChildByName("roomname");
    if (childByName == null) return;
    childByName.visible = true;
    let visible =
      e.findChildByName("home")?.visible ||
      e.findChildByName("favourite")?.visible ||
      e.findChildByName("make_favourite")?.visible;
    NavigatorUtil.cutTextToWidth(
      childByName,
      guestRoomData.roomName,
      visible ? childByName.width - 20 : childByName.width,
    );
  }
  getRoomAt(e) {
    return this.getRooms()[e] ?? null;
  }
  refreshFavouriteIcon(e, guestRoomData) {
    let r = this._navigator?.data.isRoomFavourite(guestRoomData.flatId) ?? false;
    let a = this.isHome(guestRoomData);
    this.refreshRegion(e, "make_favourite", !r && !a, this.onAddFavouriteClick);
    this.refreshRegion(e, "favourite", r && !a, this.onRemoveFavouriteClick);
  }
  isHome(guestRoomData) {
    return guestRoomData.flatId === (this._navigator?.data.homeRoomId ?? -1);
  }
  refreshRegion(e, t, r, callback) {
    let childByName = e.findChildByName(t);
    if (childByName != null) {
      if (r) {
        childByName.addEventListener(WindowMouseEvent.CLICK, callback);
        childByName.visible = true;
        this._navigator?.refreshButton(childByName, t, r, null, 0);
      } else {
        childByName.visible = false;
        if (childByName.hasEventListener(WindowMouseEvent.CLICK)) {
          childByName.removeEventListener(WindowMouseEvent.CLICK, callback);
        }
      }
    }
  }
  onRemoveFavouriteClick = __name((e) => {
    let target = e.target;
    let r = target?.parent == null ? null : this.getRoomAt(target.parent.id);
    if (r != null) {
      this._navigator?.send(new DeleteFavouriteRoomMessageComposer(r.flatId));
    }
  }, "onRemoveFavouriteClick");
  onAddFavouriteClick = __name((e) => {
    let target = e.target;
    let r = target?.parent == null ? null : this.getRoomAt(target.parent.id);
    if (r != null) {
      this._navigator?.send(new AddFavouriteRoomMessageComposer(r.flatId));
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
    let t = windowEvent;
    let r = Math.abs(this._lastMouseStageX - t.stageX);
    this._lastMouseStageX = t.stageX;
    this._fastHorizontalMove = r > 2;
  }
};
