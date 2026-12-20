var RoomPopupCtrl = class extends PopupCtrl {
  constructor(habboNavigator, r, a) {
    super(habboNavigator, r, a, "grs_guest_room_details_long");
    this._habboNavigator = habboNavigator;
    this._tagRenderer = new TagRenderer(habboNavigator, this.hideInstantly.bind(this));
    this._guildInfoCtrl = new GuildInfoCtrl(habboNavigator);
  }
  static {
    __name(this, "RoomPopupCtrl");
  }
  _details = null;
  _room = null;
  _tagRenderer;
  _guildInfoCtrl;
  set room(room) {
    this._room = room;
  }
  refreshContent(t) {
    if (
      this._room == null ||
      (this._details == null && (this._details = t.findChildByName("details_container")), this._details == null)
    )
      return;
    this._details.visible = true;
    this._tagRenderer.useHashTags = true;
    NavigatorUtil.hideChildren(this._details);
    this._guildInfoCtrl.refresh(this._details, this._room);
    this.refreshRoomName(this._details, this._room);
    this.refreshOwnerName();
    this.refreshTextWithCaption("roomctg", this._details, this.getRoomCtg(this._room.categoryId));
    this.refreshRoomDesc(this._details, this._room);
    this.refreshExtraCont();
    this.refreshEventInfo(this._room);
    this.refreshRoomSettings();
    this.refreshInfo(this._details, "trading_allowed", this._room.tradeMode === RoomTradingLevelEnum.FREE_TRADING);
    this.refreshInfo(this._details, "doormode_doorbell", this._room.doorMode === 1);
    this.refreshInfo(this._details, "doormode_password", this._room.doorMode === 2);
    this.refreshInfo(this._details, "doormode_invisible", this._room.doorMode === 3);
    if (this._room.doorMode === RoomSettingsData.DOORMODE_FRIENDS_ONLY) {
      let a = "roomsettings.access_rights.friends";
      let text = this._habboNavigator.getText(a);
      this.refreshInfo(this._details, "doormode_friends", true, text === a ? "Friends Only" : text);
    }
    NavigatorUtil.moveChildrenToColumn(
      this._details,
      [
        "guild_info",
        "roomname",
        "roomctg_cont",
        "roomowner_cont",
        "roomdesc",
        "extra_cont",
        "doormode_doorbell",
        "doormode_password",
        "doormode_invisible",
        "doormode_friends",
        "trading_allowed",
        "eventinfo_cont",
        "roomsettings_cont",
      ],
      0,
      0,
    );
    let childByName = this._details.findChildByName("guild_info");
    if (childByName != null) {
      childByName.x = 2;
    }
    this._details.height = NavigatorUtil.getLowestPoint(this._details);
  }
  refreshOwnerName() {
    if (this._details == null || this._room == null) return;
    let childByName = this._details.findChildByName("roomowner");
    let childByName2 = this._details.findChildByName("roomowner_cont");
    if (!(childByName == null || childByName2 == null)) {
      childByName2.procedure = this.onOwnerName;
      childByName.caption = this._room.showOwner ? this._room.ownerName : "";
      childByName2.visible = this._room.showOwner && this._room.ownerName !== "" && this._room.ownerName !== "-";
      ExtendedProfileIcon.setUserInfoState(false, childByName2);
      NavigatorUtil.layoutChildrenInArea(childByName2, 1e3, 10, 2);
    }
  }
  refreshRoomSettings() {
    if (this._details == null || this._room == null) return;
    let childByName = this._details.findChildByName("roomsettings_cont");
    if (childByName != null) {
      childByName.procedure = this.onRoomSettings;
      childByName.visible = this._habboNavigator.sessionData.userId === this._room.ownerId;
      NavigatorUtil.layoutChildrenInArea(childByName, 1e3, 10, 2);
    }
  }
  refreshExtraCont() {
    if (this._details == null || this._room == null) return;
    let childByName = this._details.findChildByName("extra_cont");
    if (childByName != null) {
      NavigatorUtil.hideChildren(childByName);
      this._tagRenderer.refreshTags(childByName, this._room.tags);
      if (this._room.score > 0) {
        this.refreshTextWithCaption("rating", childByName, `${this._room.score}`);
        let childByName2 = childByName.findChildByName("rating_cont");
        if (childByName2 != null) {
          childByName2.visible = true;
        }
      }
      if (NavigatorUtil.hasVisibleChildren(childByName)) {
        NavigatorUtil.moveChildrenToColumn(childByName, ["tags", "startedat_cont", "rating_cont"], 0, 3);
        childByName.height = NavigatorUtil.getLowestPoint(childByName) + 4;
        childByName.visible = true;
      }
    }
  }
  refreshEventInfo(guestRoomData) {
    if (this._details == null || guestRoomData.roomAdName == null || guestRoomData.roomAdName.length === 0) return;
    let childByName = this._details.findChildByName("eventinfo_cont");
    if (childByName == null) return;
    NavigatorUtil.hideChildren(childByName);
    let childByName2 = childByName.findChildByName("eventinfo_name");
    let childByName3 = childByName.findChildByName("eventinfo_desc");
    let o = childByName.findChildByName("eventinfo_expirationtime");
    let d = childByName.findChildByName("eventinfo.caption");
    let c = childByName.findChildByName("eventinfo_child_container");
    if (!(childByName2 == null || childByName3 == null || o == null || d == null || c == null)) {
      childByName2.caption = guestRoomData.roomAdName;
      childByName3.caption = guestRoomData.roomAdDescription;
      o.caption = FriendlyTime.getFriendlyTime(
        this._habboNavigator.localization,
        guestRoomData.roomAdExpiresInMin * 60,
      );
      childByName3.height = childByName3.textHeight + 10;
      o.y = childByName3.y + childByName3.height;
      childByName.height = childByName2.height + childByName3.height + o.height + 20;
      c.x = d.textWidth + 5;
      c.height = NavigatorUtil.getLowestPoint(c) + 5;
      childByName.visible = true;
      d.visible = true;
      c.visible = true;
    }
  }
  refreshRoomName(t, guestRoomData) {
    let childByName = t.getChildByName("roomname");
    if (childByName != null) {
      childByName.visible = true;
      childByName.text = guestRoomData.roomName;
      childByName.height = childByName.textHeight + 3;
    }
  }
  refreshRoomDesc(t, guestRoomData) {
    if (guestRoomData.description === "") return;
    let childByName = t.getChildByName("roomdesc");
    if (childByName != null) {
      childByName.text = guestRoomData.description;
      childByName.height = childByName.textHeight + 10;
      childByName.y = NavigatorUtil.getLowestPoint(t);
      childByName.visible = true;
    }
  }
  refreshTextWithCaption(t, r, a) {
    let childByName = r.findChildByName(`${t}_cont`);
    if (childByName == null) return;
    let childByName2 = childByName.getChildByName(t);
    let childByName3 = childByName.getChildByName(`${t}.caption`);
    if (!(childByName2 == null || childByName3 == null)) {
      childByName.visible = true;
      childByName2.text = a;
      NavigatorUtil.moveChildrenToRow(childByName, [`${t}.caption`, t], childByName3.x, 0, 2);
    }
  }
  refreshInfo(t, r, a, s) {
    if (!a) return;
    let childByName = t.findChildByName(r);
    if (
      childByName != null &&
      ((childByName.visible = true), this.navigator?.refreshButton(childByName, r, true, null, 0), s != null)
    ) {
      let childByName2 = childByName.getChildByName("infotxt");
      if (childByName2 != null) {
        childByName2.caption = s;
      }
    }
  }
  getRoomCtg(t) {
    for (let r of this._habboNavigator.data.allCategories) if (r.nodeId === t) return r.nodeName;
    return "";
  }
  onOwnerName = __name((...t) => {
    if (this._room == null) return;
    let r = t[0];
    let a = t[1];
    ExtendedProfileIcon.onEntry(r, a);
    if (r.type === WindowMouseEvent.CLICK) {
      this._habboNavigator.trackGoogle("extendedProfile", "navigator_roomPopup");
      this._habboNavigator.send(new GetExtendedProfileMessageComposer(this._room.ownerId));
      this.hideInstantly();
    }
  }, "onOwnerName");
  onRoomSettings = __name((...t) => {
    if (this._room == null) return;
    if (t[0].type === WindowMouseEvent.CLICK) {
      this._habboNavigator.trackGoogle("roomInfo", "editRoomSettings");
      this._habboNavigator.roomSettingsCtrl?.startRoomSettingsEditFromNavigator(
        this._room.flatId,
        this._room.habboGroupId,
      );
      this.hideInstantly();
    }
  }, "onRoomSettings");
};
