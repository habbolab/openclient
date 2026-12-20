var RoomAdListCtrl = class extends GuestRoomListCtrl {
  static {
    __name(this, "RoomAdListCtrl");
  }
  constructor(navigator, t, r) {
    super(navigator, t, r);
  }
  getListEntry(e) {
    let xmlWindow = this.navigator?.getXmlWindow("grs_room_ads_details_phase_one");
    if (xmlWindow == null) throw new Error("Failed to build room ad entry");
    xmlWindow.background = true;
    xmlWindow.id = e;
    xmlWindow.addEventListener(WindowMouseEvent.MOVE, this.onRowMouseMove);
    xmlWindow.addEventListener(WindowMouseEvent.OVER, this.onRowMouseOver);
    xmlWindow.addEventListener(WindowMouseEvent.OUT, this.onRowMouseOut);
    xmlWindow.addEventListener(WindowMouseEvent.CLICK, this.onRowMouseClick);
    xmlWindow.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
    xmlWindow.setParamFlag(HabboWindowParam.RELATIVE_HORIZONTAL_SCALE_STRECH, true);
    xmlWindow.color = this.getBgColor(e);
    return xmlWindow;
  }
  refreshEntryDetails(e, guestRoomData) {
    e.visible = true;
    let childByName = e.getChildByName("adname");
    if (childByName != null) {
      childByName.visible = true;
      NavigatorUtil.cutTextToWidth(childByName, guestRoomData.roomAdName, e.width);
    }
    this.navigator?.refreshButton(
      e,
      "doormode_doorbell_small",
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_CLOSED,
      null,
      0,
    );
    this.navigator?.refreshButton(
      e,
      "doormode_password_small",
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_PASSWORD,
      null,
      0,
    );
    this.navigator?.refreshButton(
      e,
      "doormode_invisible_small",
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_INVISIBLE,
      null,
      0,
    );
    this._userCountRenderer.refreshUserCount(
      guestRoomData.maxUserCount,
      e,
      guestRoomData.userCount,
      "${navigator.usercounttooltip.users}",
      308,
      2,
    );
  }
  onMouseClick(windowEvent) {
    let target = windowEvent.target;
    let r = target == null ? null : this.getRooms()[target.id];
    if (r != null) {
      this.navigator?.send(new RoomAdEventTabAdClickedComposer(r.flatId, r.roomAdName, r.roomAdExpiresInMin));
    }
    super.onMouseClick(windowEvent);
  }
};
