var RoomAdListCtrl = class extends GuestRoomListCtrl {
  static {
    __name(this, "RoomAdListCtrl");
  }
  constructor(navigator, extraEntryWidth, showRoomNumbers) {
    super(navigator, extraEntryWidth, showRoomNumbers);
  }
  getListEntry(index) {
    let xmlWindow = this.navigator?.getXmlWindow("grs_room_ads_details_phase_one");
    if (xmlWindow == null) throw new Error("Failed to build room ad entry");
    xmlWindow.background = true;
    xmlWindow.id = index;
    xmlWindow.addEventListener(WindowMouseEvent.MOVE, this.onRowMouseMove);
    xmlWindow.addEventListener(WindowMouseEvent.OVER, this.onRowMouseOver);
    xmlWindow.addEventListener(WindowMouseEvent.OUT, this.onRowMouseOut);
    xmlWindow.addEventListener(WindowMouseEvent.CLICK, this.onRowMouseClick);
    xmlWindow.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
    xmlWindow.setParamFlag(HabboWindowParam.RELATIVE_HORIZONTAL_SCALE_STRECH, true);
    xmlWindow.color = this.getBgColor(index);
    return xmlWindow;
  }
  refreshEntryDetails(entry, guestRoomData) {
    entry.visible = true;
    let childByName = entry.getChildByName("adname");
    if (childByName != null) {
      childByName.visible = true;
      NavigatorUtil.cutTextToWidth(childByName, guestRoomData.roomAdName, entry.width);
    }
    this.navigator?.refreshButton(
      entry,
      "doormode_doorbell_small",
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_CLOSED,
      null,
      0,
    );
    this.navigator?.refreshButton(
      entry,
      "doormode_password_small",
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_PASSWORD,
      null,
      0,
    );
    this.navigator?.refreshButton(
      entry,
      "doormode_invisible_small",
      guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_INVISIBLE,
      null,
      0,
    );
    this._userCountRenderer.refreshUserCount(
      guestRoomData.maxUserCount,
      entry,
      guestRoomData.userCount,
      "${navigator.usercounttooltip.users}",
      308,
      2,
    );
  }
  onMouseClick(windowEvent) {
    let target = windowEvent.target;
    let room = target == null ? null : this.getRooms()[target.id];
    if (room != null) {
      this.navigator?.send(new RoomAdEventTabAdClickedComposer(room.flatId, room.roomAdName, room.roomAdExpiresInMin));
    }
    super.onMouseClick(windowEvent);
  }
};
