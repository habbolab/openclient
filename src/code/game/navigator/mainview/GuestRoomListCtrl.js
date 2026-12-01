var GuestRoomListCtrl = class {
  constructor(e, t, r) {
    this._navigator = e;
    this._extraEntryWidth = t;
    this._showRoomNumbers = r;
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
  set content(e) {
    this._content = e;
    this._list = this._content?.findChildByName("item_list");
    this._scrollV = this._content?.findChildByName("scroller");
    if (e == null) {
      this._roomPopupCtrl.closePopup();
    }
  }
  get content() {
    return this._content;
  }
  refresh() {
    if (this._list == null || this._content == null) return;
    let e = this.getRooms();
    let t = this.getVisibleEntryCount();
    this._list.autoArrangeItems = false;
    for (let a = 0; ; a++)
      if (a < e.length) this.refreshEntry(true, a, e[a]);
      else if (this.refreshEntry(false, a, null)) break;
    this._list.autoArrangeItems = true;
    if (this._scrollV != null && this.getVisibleEntryCount() !== t) {
      this._scrollV.scrollV = 0;
    }
    let r = this._content.findChildByName("no_rooms_found");
    if (r != null) {
      r.visible = e.length < 1;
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
    let t = this._navigator?.getXmlWindow("grs_guest_room_details_phase_one");
    if (t == null) throw new Error("Failed to build guest room list entry");
    t.background = true;
    t.id = e;
    t.addEventListener(WindowMouseEvent.MOVE, this.onRowMouseMove);
    t.addEventListener(WindowMouseEvent.OVER, this.onRowMouseOver);
    t.addEventListener(WindowMouseEvent.OUT, this.onRowMouseOut);
    t.addEventListener(WindowMouseEvent.CLICK, this.onRowMouseClick);
    t.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
    t.setParamFlag(HabboWindowParam.RELATIVE_HORIZONTAL_SCALE_STRECH, true);
    t.color = this.getBgColor(e);
    if (this._showRoomNumbers) {
      let a = t.findChildByName("roomname");
      if (a != null) {
        a.x += 20;
        a.width -= 20;
      }
    }
    return t;
  }
  getBgColor(e) {
    return e % 2 !== 0 ? 4294967295 : 4292797682;
  }
  refreshEntryDetails(e, t) {
    e.visible = true;
    NavigatorUtil.hideChildren(e);
    this.refreshFavouriteIcon(e, t);
    let r =
      t.doorMode === RoomSettingsFlatInfo.DOORMODE_CLOSED ||
      t.doorMode === RoomSettingsFlatInfo.DOORMODE_PASSWORD ||
      t.doorMode === RoomSettingsFlatInfo.DOORMODE_INVISIBLE
        ? "group_base_icon"
        : "group_base_icon_no_doormode";
    this._navigator?.refreshButton(e, r, t.habboGroupId > 0, null, 0, "group_base_icon");
    this._navigator?.refreshButton(e, "home", this.isHome(t), null, 0);
    this._navigator?.refreshButton(
      e,
      "doormode_doorbell_small",
      t.doorMode === RoomSettingsFlatInfo.DOORMODE_CLOSED,
      null,
      0,
    );
    this._navigator?.refreshButton(
      e,
      "doormode_password_small",
      t.doorMode === RoomSettingsFlatInfo.DOORMODE_PASSWORD,
      null,
      0,
    );
    this._navigator?.refreshButton(
      e,
      "doormode_invisible_small",
      t.doorMode === RoomSettingsFlatInfo.DOORMODE_INVISIBLE,
      null,
      0,
    );
    if (this._showRoomNumbers) {
      let a = e.findChildByName("room_number");
      if (a != null) {
        a.visible = true;
        a.caption = `${e.id + 1}.`;
      }
    }
    this.refreshRoomName(e, t);
    this._userCountRenderer.refreshUserCount(
      t.maxUserCount,
      e,
      t.userCount,
      "${navigator.usercounttooltip.users}",
      308,
      2,
    );
    e.name = `guestroom_${t.ownerName}_${t.roomName}`;
  }
  onMouseMove(e) {
    this.checkFastHorizontalMove(e);
  }
  onMouseOver(e) {
    let t = e.target;
    if (t == null || (this._roomPopupCtrl.visible && this._fastHorizontalMove)) return;
    this.hilite(t);
    let r = this.getRoomAt(t.id);
    if (r != null) {
      this._roomPopupCtrl.room = r;
      this._roomPopupCtrl.showPopup(t);
    }
  }
  onMouseOut(e) {
    let t = e.target;
    if (t != null) {
      if (!NavigatorUtil.containsMouse(t)) {
        t.color = this.getBgColor(t.id);
        this._roomPopupCtrl.closePopup();
      }
    }
  }
  onMouseClick(e) {
    let t = e.target;
    if (t == null || this._navigator == null) return;
    let r = this.getRoomAt(t.id);
    if (r != null) {
      if (r.ownerName !== this._navigator.sessionData.userName) {
        if (r.habboGroupId !== 0) {
          this._navigator.goToPrivateRoom(r.flatId);
          return;
        }
        let a = e;
        let s = new FlashPoint(a.stageX, a.stageY);
        switch (r.doorMode) {
          case RoomSettingsFlatInfo.DOORMODE_PASSWORD:
            this._navigator.passwordInput?.show(r, s);
            return;
          case RoomSettingsFlatInfo.DOORMODE_CLOSED:
            this._navigator.doorbell?.show(r, s);
            return;
        }
      }
      this.beforeEnterRoom(t.id);
      this._navigator.goToRoom(r.flatId, true, "", t.id);
      this._roomPopupCtrl.hideInstantly();
    }
  }
  getVisibleEntryCount() {
    if (this._list == null) return 0;
    let e = 0;
    for (let t = 0; t < this._list.numListItems; t++)
      if (this._list.getListItemAt(t)?.visible) {
        e++;
      }
    return e;
  }
  refreshEntry(e, t, r) {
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
    if (e && r != null) {
      this.refreshEntryDetails(a, r);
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
    let t = this._content?.findChildByName("scroller");
    if (!(t == null || t.visible)) {
      e.width += 22;
    }
  }
  refreshRoomName(e, t) {
    let r = e.getChildByName("roomname");
    if (r == null) return;
    r.visible = true;
    let a =
      e.findChildByName("home")?.visible ||
      e.findChildByName("favourite")?.visible ||
      e.findChildByName("make_favourite")?.visible;
    NavigatorUtil.cutTextToWidth(r, t.roomName, a ? r.width - 20 : r.width);
  }
  getRoomAt(e) {
    return this.getRooms()[e] ?? null;
  }
  refreshFavouriteIcon(e, t) {
    let r = this._navigator?.data.isRoomFavourite(t.flatId) ?? false;
    let a = this.isHome(t);
    this.refreshRegion(e, "make_favourite", !r && !a, this.onAddFavouriteClick);
    this.refreshRegion(e, "favourite", r && !a, this.onRemoveFavouriteClick);
  }
  isHome(e) {
    return e.flatId === (this._navigator?.data.homeRoomId ?? -1);
  }
  refreshRegion(e, t, r, a) {
    let s = e.findChildByName(t);
    if (s != null) {
      if (r) {
        s.addEventListener(WindowMouseEvent.CLICK, a);
        s.visible = true;
        this._navigator?.refreshButton(s, t, r, null, 0);
      } else {
        s.visible = false;
        if (s.hasEventListener(WindowMouseEvent.CLICK)) {
          s.removeEventListener(WindowMouseEvent.CLICK, a);
        }
      }
    }
  }
  onRemoveFavouriteClick = __name((e) => {
    let t = e.target;
    let r = t?.parent == null ? null : this.getRoomAt(t.parent.id);
    if (r != null) {
      this._navigator?.send(new DeleteFavouriteRoomMessageComposer(r.flatId));
    }
  }, "onRemoveFavouriteClick");
  onAddFavouriteClick = __name((e) => {
    let t = e.target;
    let r = t?.parent == null ? null : this.getRoomAt(t.parent.id);
    if (r != null) {
      this._navigator?.send(new AddFavouriteRoomMessageComposer(r.flatId));
    }
  }, "onAddFavouriteClick");
  hilite(e) {
    if (this._hilitedRow != null && !this._hilitedRow.disposed) {
      this._hilitedRow.color = this.getBgColor(this._hilitedRow.id);
    }
    this._hilitedRow = e;
    e.color = 4288861930;
  }
  checkFastHorizontalMove(e) {
    let t = e;
    let r = Math.abs(this._lastMouseStageX - t.stageX);
    this._lastMouseStageX = t.stageX;
    this._fastHorizontalMove = r > 2;
  }
};
