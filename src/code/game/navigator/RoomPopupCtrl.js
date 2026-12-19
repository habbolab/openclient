var RoomPopupCtrl = class extends PopupCtrl {
  constructor(t, r, a) {
    super(t, r, a, "grs_guest_room_details_long");
    this._habboNavigator = t;
    this._tagRenderer = new TagRenderer(t, this.hideInstantly.bind(this));
    this._guildInfoCtrl = new GuildInfoCtrl(t);
  }
  static {
    __name(this, "RoomPopupCtrl");
  }
  _details = null;
  _room = null;
  _tagRenderer;
  _guildInfoCtrl;
  set room(t) {
    this._room = t;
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
      let s = this._habboNavigator.getText(a);
      this.refreshInfo(this._details, "doormode_friends", true, s === a ? "Friends Only" : s);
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
    let r = this._details.findChildByName("guild_info");
    if (r != null) {
      r.x = 2;
    }
    this._details.height = NavigatorUtil.getLowestPoint(this._details);
  }
  refreshOwnerName() {
    if (this._details == null || this._room == null) return;
    let t = this._details.findChildByName("roomowner");
    let r = this._details.findChildByName("roomowner_cont");
    if (!(t == null || r == null)) {
      r.procedure = this.onOwnerName;
      t.caption = this._room.showOwner ? this._room.ownerName : "";
      r.visible = this._room.showOwner && this._room.ownerName !== "" && this._room.ownerName !== "-";
      ExtendedProfileIcon.setUserInfoState(false, r);
      NavigatorUtil.layoutChildrenInArea(r, 1e3, 10, 2);
    }
  }
  refreshRoomSettings() {
    if (this._details == null || this._room == null) return;
    let t = this._details.findChildByName("roomsettings_cont");
    if (t != null) {
      t.procedure = this.onRoomSettings;
      t.visible = this._habboNavigator.sessionData.userId === this._room.ownerId;
      NavigatorUtil.layoutChildrenInArea(t, 1e3, 10, 2);
    }
  }
  refreshExtraCont() {
    if (this._details == null || this._room == null) return;
    let t = this._details.findChildByName("extra_cont");
    if (t != null) {
      NavigatorUtil.hideChildren(t);
      this._tagRenderer.refreshTags(t, this._room.tags);
      if (this._room.score > 0) {
        this.refreshTextWithCaption("rating", t, `${this._room.score}`);
        let r = t.findChildByName("rating_cont");
        if (r != null) {
          r.visible = true;
        }
      }
      if (NavigatorUtil.hasVisibleChildren(t)) {
        NavigatorUtil.moveChildrenToColumn(t, ["tags", "startedat_cont", "rating_cont"], 0, 3);
        t.height = NavigatorUtil.getLowestPoint(t) + 4;
        t.visible = true;
      }
    }
  }
  refreshEventInfo(t) {
    if (this._details == null || t.roomAdName == null || t.roomAdName.length === 0) return;
    let r = this._details.findChildByName("eventinfo_cont");
    if (r == null) return;
    NavigatorUtil.hideChildren(r);
    let a = r.findChildByName("eventinfo_name");
    let s = r.findChildByName("eventinfo_desc");
    let o = r.findChildByName("eventinfo_expirationtime");
    let d = r.findChildByName("eventinfo.caption");
    let c = r.findChildByName("eventinfo_child_container");
    if (!(a == null || s == null || o == null || d == null || c == null)) {
      a.caption = t.roomAdName;
      s.caption = t.roomAdDescription;
      o.caption = FriendlyTime.getFriendlyTime(this._habboNavigator.localization, t.roomAdExpiresInMin * 60);
      s.height = s.textHeight + 10;
      o.y = s.y + s.height;
      r.height = a.height + s.height + o.height + 20;
      c.x = d.textWidth + 5;
      c.height = NavigatorUtil.getLowestPoint(c) + 5;
      r.visible = true;
      d.visible = true;
      c.visible = true;
    }
  }
  refreshRoomName(t, r) {
    let a = t.getChildByName("roomname");
    if (a != null) {
      a.visible = true;
      a.text = r.roomName;
      a.height = a.textHeight + 3;
    }
  }
  refreshRoomDesc(t, r) {
    if (r.description === "") return;
    let a = t.getChildByName("roomdesc");
    if (a != null) {
      a.text = r.description;
      a.height = a.textHeight + 10;
      a.y = NavigatorUtil.getLowestPoint(t);
      a.visible = true;
    }
  }
  refreshTextWithCaption(t, r, a) {
    let s = r.findChildByName(`${t}_cont`);
    if (s == null) return;
    let o = s.getChildByName(t);
    let d = s.getChildByName(`${t}.caption`);
    if (!(o == null || d == null)) {
      s.visible = true;
      o.text = a;
      NavigatorUtil.moveChildrenToRow(s, [`${t}.caption`, t], d.x, 0, 2);
    }
  }
  refreshInfo(t, r, a, s) {
    if (!a) return;
    let o = t.findChildByName(r);
    if (o != null && ((o.visible = true), this.navigator?.refreshButton(o, r, true, null, 0), s != null)) {
      let d = o.getChildByName("infotxt");
      if (d != null) {
        d.caption = s;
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
