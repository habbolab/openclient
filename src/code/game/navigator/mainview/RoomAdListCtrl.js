var RoomAdListCtrl = class extends GuestRoomListCtrl {
  static {
    __name(this, "RoomAdListCtrl");
  }
  constructor(e, t, r) {
    super(e, t, r);
  }
  getListEntry(e) {
    let t = this.navigator?.getXmlWindow("grs_room_ads_details_phase_one");
    if (t == null) throw new Error("Failed to build room ad entry");
    t.background = true;
    t.id = e;
    t.addEventListener(WindowMouseEvent.MOVE, this.onRowMouseMove);
    t.addEventListener(WindowMouseEvent.OVER, this.onRowMouseOver);
    t.addEventListener(WindowMouseEvent.OUT, this.onRowMouseOut);
    t.addEventListener(WindowMouseEvent.CLICK, this.onRowMouseClick);
    t.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
    t.setParamFlag(HabboWindowParam.RELATIVE_HORIZONTAL_SCALE_STRECH, true);
    t.color = this.getBgColor(e);
    return t;
  }
  refreshEntryDetails(e, t) {
    e.visible = true;
    let r = e.getChildByName("adname");
    if (r != null) {
      r.visible = true;
      NavigatorUtil.cutTextToWidth(r, t.roomAdName, e.width);
    }
    this.navigator?.refreshButton(
      e,
      "doormode_doorbell_small",
      t.doorMode === RoomSettingsFlatInfo.DOORMODE_CLOSED,
      null,
      0,
    );
    this.navigator?.refreshButton(
      e,
      "doormode_password_small",
      t.doorMode === RoomSettingsFlatInfo.DOORMODE_PASSWORD,
      null,
      0,
    );
    this.navigator?.refreshButton(
      e,
      "doormode_invisible_small",
      t.doorMode === RoomSettingsFlatInfo.DOORMODE_INVISIBLE,
      null,
      0,
    );
    this._userCountRenderer.refreshUserCount(
      t.maxUserCount,
      e,
      t.userCount,
      "${navigator.usercounttooltip.users}",
      308,
      2,
    );
  }
  onMouseClick(e) {
    let t = e.target;
    let r = t == null ? null : this.getRooms()[t.id];
    if (r != null) {
      this.navigator?.send(new RoomAdEventTabAdClickedComposer(r.flatId, r.roomAdName, r.roomAdExpiresInMin));
    }
    super.onMouseClick(e);
  }
};
