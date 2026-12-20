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
    let guildInfo = this._details.findChildByName("guild_info");
    if (guildInfo != null) {
      guildInfo.x = 2;
    }
    this._details.height = NavigatorUtil.getLowestPoint(this._details);
  }
  refreshOwnerName() {
    if (this._details == null || this._room == null) return;
    let roomowner = this._details.findChildByName("roomowner");
    let roomownerContainer = this._details.findChildByName("roomowner_cont");
    if (!(roomowner == null || roomownerContainer == null)) {
      roomownerContainer.procedure = this.onOwnerName;
      roomowner.caption = this._room.showOwner ? this._room.ownerName : "";
      roomownerContainer.visible = this._room.showOwner && this._room.ownerName !== "" && this._room.ownerName !== "-";
      ExtendedProfileIcon.setUserInfoState(false, roomownerContainer);
      NavigatorUtil.layoutChildrenInArea(roomownerContainer, 1e3, 10, 2);
    }
  }
  refreshRoomSettings() {
    if (this._details == null || this._room == null) return;
    let roomsettingsContainer = this._details.findChildByName("roomsettings_cont");
    if (roomsettingsContainer != null) {
      roomsettingsContainer.procedure = this.onRoomSettings;
      roomsettingsContainer.visible = this._habboNavigator.sessionData.userId === this._room.ownerId;
      NavigatorUtil.layoutChildrenInArea(roomsettingsContainer, 1e3, 10, 2);
    }
  }
  refreshExtraCont() {
    if (this._details == null || this._room == null) return;
    let extraContainer = this._details.findChildByName("extra_cont");
    if (extraContainer != null) {
      NavigatorUtil.hideChildren(extraContainer);
      this._tagRenderer.refreshTags(extraContainer, this._room.tags);
      if (this._room.score > 0) {
        this.refreshTextWithCaption("rating", extraContainer, `${this._room.score}`);
        let ratingContainer = extraContainer.findChildByName("rating_cont");
        if (ratingContainer != null) {
          ratingContainer.visible = true;
        }
      }
      if (NavigatorUtil.hasVisibleChildren(extraContainer)) {
        NavigatorUtil.moveChildrenToColumn(extraContainer, ["tags", "startedat_cont", "rating_cont"], 0, 3);
        extraContainer.height = NavigatorUtil.getLowestPoint(extraContainer) + 4;
        extraContainer.visible = true;
      }
    }
  }
  refreshEventInfo(guestRoomData) {
    if (this._details == null || guestRoomData.roomAdName == null || guestRoomData.roomAdName.length === 0) return;
    let eventinfoContainer = this._details.findChildByName("eventinfo_cont");
    if (eventinfoContainer == null) return;
    NavigatorUtil.hideChildren(eventinfoContainer);
    let eventinfoName = eventinfoContainer.findChildByName("eventinfo_name");
    let eventinfoDescription = eventinfoContainer.findChildByName("eventinfo_desc");
    let expirationTime = eventinfoContainer.findChildByName("eventinfo_expirationtime");
    let caption = eventinfoContainer.findChildByName("eventinfo.caption");
    let childContainer = eventinfoContainer.findChildByName("eventinfo_child_container");
    if (!(
      eventinfoName == null ||
      eventinfoDescription == null ||
      expirationTime == null ||
      caption == null ||
      childContainer == null
    )) {
      eventinfoName.caption = guestRoomData.roomAdName;
      eventinfoDescription.caption = guestRoomData.roomAdDescription;
      expirationTime.caption = FriendlyTime.getFriendlyTime(
        this._habboNavigator.localization,
        guestRoomData.roomAdExpiresInMin * 60,
      );
      eventinfoDescription.height = eventinfoDescription.textHeight + 10;
      expirationTime.y = eventinfoDescription.y + eventinfoDescription.height;
      eventinfoContainer.height = eventinfoName.height + eventinfoDescription.height + expirationTime.height + 20;
      childContainer.x = caption.textWidth + 5;
      childContainer.height = NavigatorUtil.getLowestPoint(childContainer) + 5;
      eventinfoContainer.visible = true;
      caption.visible = true;
      childContainer.visible = true;
    }
  }
  refreshRoomName(container, guestRoomData) {
    let roomname = container.getChildByName("roomname");
    if (roomname != null) {
      roomname.visible = true;
      roomname.text = guestRoomData.roomName;
      roomname.height = roomname.textHeight + 3;
    }
  }
  refreshRoomDesc(container, guestRoomData) {
    if (guestRoomData.description === "") return;
    let roomdesc = container.getChildByName("roomdesc");
    if (roomdesc != null) {
      roomdesc.text = guestRoomData.description;
      roomdesc.height = roomdesc.textHeight + 10;
      roomdesc.y = NavigatorUtil.getLowestPoint(container);
      roomdesc.visible = true;
    }
  }
  refreshTextWithCaption(name, container, value) {
    let textContainer = container.findChildByName(`${name}_cont`);
    if (textContainer == null) return;
    let textField = textContainer.getChildByName(name);
    let captionField = textContainer.getChildByName(`${name}.caption`);
    if (!(textField == null || captionField == null)) {
      textContainer.visible = true;
      textField.text = value;
      NavigatorUtil.moveChildrenToRow(textContainer, [`${name}.caption`, name], captionField.x, 0, 2);
    }
  }
  refreshInfo(container, name, visible, text) {
    if (!visible) return;
    let infoWindow = container.findChildByName(name);
    if (
      infoWindow != null &&
      ((infoWindow.visible = true), this.navigator?.refreshButton(infoWindow, name, true, null, 0), text != null)
    ) {
      let infotxt = infoWindow.getChildByName("infotxt");
      if (infotxt != null) {
        infotxt.caption = text;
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
