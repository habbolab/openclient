var RoomPopupCtrl = class extends PopupCtrl {
  constructor(habboNavigator, popupOffsetRight, popupOffsetLeft) {
    super(habboNavigator, popupOffsetRight, popupOffsetLeft, "grs_guest_room_details_long");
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
  refreshContent(popup) {
    if (
      this._room == null ||
      (this._details == null && (this._details = popup.findChildByName("details_container")), this._details == null)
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
      let key = "roomsettings.access_rights.friends";
      let text = this._habboNavigator.getText(key);
      this.refreshInfo(this._details, "doormode_friends", true, text === key ? "Friends Only" : text);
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
    let expirationTime = childByName.findChildByName("eventinfo_expirationtime");
    let caption = childByName.findChildByName("eventinfo.caption");
    let childContainer = childByName.findChildByName("eventinfo_child_container");
    if (!(
      childByName2 == null ||
      childByName3 == null ||
      expirationTime == null ||
      caption == null ||
      childContainer == null
    )) {
      childByName2.caption = guestRoomData.roomAdName;
      childByName3.caption = guestRoomData.roomAdDescription;
      expirationTime.caption = FriendlyTime.getFriendlyTime(
        this._habboNavigator.localization,
        guestRoomData.roomAdExpiresInMin * 60,
      );
      childByName3.height = childByName3.textHeight + 10;
      expirationTime.y = childByName3.y + childByName3.height;
      childByName.height = childByName2.height + childByName3.height + expirationTime.height + 20;
      childContainer.x = caption.textWidth + 5;
      childContainer.height = NavigatorUtil.getLowestPoint(childContainer) + 5;
      childByName.visible = true;
      caption.visible = true;
      childContainer.visible = true;
    }
  }
  refreshRoomName(container, guestRoomData) {
    let childByName = container.getChildByName("roomname");
    if (childByName != null) {
      childByName.visible = true;
      childByName.text = guestRoomData.roomName;
      childByName.height = childByName.textHeight + 3;
    }
  }
  refreshRoomDesc(container, guestRoomData) {
    if (guestRoomData.description === "") return;
    let childByName = container.getChildByName("roomdesc");
    if (childByName != null) {
      childByName.text = guestRoomData.description;
      childByName.height = childByName.textHeight + 10;
      childByName.y = NavigatorUtil.getLowestPoint(container);
      childByName.visible = true;
    }
  }
  refreshTextWithCaption(name, container, value) {
    let childByName = container.findChildByName(`${name}_cont`);
    if (childByName == null) return;
    let childByName2 = childByName.getChildByName(name);
    let childByName3 = childByName.getChildByName(`${name}.caption`);
    if (!(childByName2 == null || childByName3 == null)) {
      childByName.visible = true;
      childByName2.text = value;
      NavigatorUtil.moveChildrenToRow(childByName, [`${name}.caption`, name], childByName3.x, 0, 2);
    }
  }
  refreshInfo(container, name, visible, text) {
    if (!visible) return;
    let childByName = container.findChildByName(name);
    if (
      childByName != null &&
      ((childByName.visible = true), this.navigator?.refreshButton(childByName, name, true, null, 0), text != null)
    ) {
      let childByName2 = childByName.getChildByName("infotxt");
      if (childByName2 != null) {
        childByName2.caption = text;
      }
    }
  }
  getRoomCtg(categoryId) {
    for (let category of this._habboNavigator.data.allCategories)
      if (category.nodeId === categoryId) return category.nodeName;
    return "";
  }
  onOwnerName = __name((...args) => {
    if (this._room == null) return;
    let event = args[0];
    let window = args[1];
    ExtendedProfileIcon.onEntry(event, window);
    if (event.type === WindowMouseEvent.CLICK) {
      this._habboNavigator.trackGoogle("extendedProfile", "navigator_roomPopup");
      this._habboNavigator.send(new GetExtendedProfileMessageComposer(this._room.ownerId));
      this.hideInstantly();
    }
  }, "onOwnerName");
  onRoomSettings = __name((...args) => {
    if (this._room == null) return;
    if (args[0].type === WindowMouseEvent.CLICK) {
      this._habboNavigator.trackGoogle("roomInfo", "editRoomSettings");
      this._habboNavigator.roomSettingsCtrl?.startRoomSettingsEditFromNavigator(
        this._room.flatId,
        this._room.habboGroupId,
      );
      this.hideInstantly();
    }
  }, "onRoomSettings");
};
