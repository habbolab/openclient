var RoomInfoPopup = class {
  static {
    __name(this, "RoomInfoPopup");
  }
  _window = null;
  _navigator;
  _roomTags = [];
  _guestRoomData = null;
  _lastPosition = new FlashPoint(-1, -1);
  _roomHomeAltered = false;
  _roomHomeAlteredValue = false;
  _roomFavoriteAltered = false;
  _roomFavoriteAlteredValue = false;
  constructor(e) {
    this._navigator = e;
  }
  show(e) {
    if (e) {
      if (!this._window) {
        this.createWindow();
      }
      this.populate();
      if (this._window) {
        this._window.visible = true;
      }
      return;
    }
    this._roomHomeAltered = false;
    this._roomFavoriteAltered = false;
    if (this._window) {
      this._window.visible = false;
    }
  }
  get visible() {
    return this._window?.visible ?? false;
  }
  showAt(e, t, r) {
    let a = !this.visible;
    this.show(e);
    if (e && this._window) {
      let s = new FlashPoint(t, r - this._window.height / 2);
      if ((this._lastPosition.x !== s.x || this._lastPosition.y !== s.y) && a && this._guestRoomData) {
        this._navigator.trackEventLog(
          "browse.openroominfo",
          "Results",
          this._guestRoomData.roomName,
          this._guestRoomData.flatId,
        );
      }
      this.position = s;
      this._window.activate();
    }
  }
  setData(e) {
    if (this._guestRoomData == null || this._guestRoomData.flatId !== e.flatId) {
      this._roomHomeAltered = false;
      this._roomFavoriteAltered = false;
    }
    this._guestRoomData = e;
  }
  getGlobalRectangle(e) {
    this._window?.getGlobalRectangle(e);
  }
  refreshHomeState() {
    this._roomHomeAltered = false;
    if (this._window?.visible && this._guestRoomData != null) {
      this.requireChildWindow("home_icon").assetUri = `newnavigator_icon_home_${this.roomIsHome ? "yes" : "no"}`;
    }
  }
  set position(e) {
    if (this._window) {
      this._window.position = e;
      this._lastPosition = e;
    }
  }
  get roomIsHome() {
    return this._guestRoomData
      ? this._roomHomeAltered
        ? this._roomHomeAlteredValue
        : this._navigator.legacyNavigator.isRoomHome(this._guestRoomData.flatId)
      : false;
  }
  set roomIsHome(e) {
    this._roomHomeAltered = true;
    this._roomHomeAlteredValue = e;
  }
  get roomIsFavorite() {
    return this._guestRoomData
      ? this._roomFavoriteAltered
        ? this._roomFavoriteAlteredValue
        : this._navigator.legacyNavigator.isFavouriteRoom(this._guestRoomData.flatId)
      : false;
  }
  set roomIsFavorite(e) {
    this._roomFavoriteAltered = true;
    this._roomFavoriteAlteredValue = e;
  }
  populate() {
    if (!this._guestRoomData || !this._window) return;
    let e = this.requireChildWindow("main_content");
    let t = this.requireChildWindow("header_content");
    let r = this.requireChildWindow("bottom_itemlist");
    let a = this._guestRoomData.groupBadgeCode !== "";
    this.requireChildWindow("room_owner_region").visible = this._guestRoomData.showOwner;
    this.requireChildWindow("room_group_region").visible = a;
    this.requireChildWindow("room_name").caption = this._guestRoomData.roomName;
    this.requireChildWindow("room_desc").caption = this._guestRoomData.description;
    this.requireChildWindow("owner_name").caption = this._guestRoomData.ownerName;
    this.requireChildWindow("room_owner_region").id = this._guestRoomData.ownerId;
    this.requireChildWindow("room_owner_region").procedure = this.wrapProcedure(this.ownerLinkProcedure.bind(this));
    this.requireChildWindow("favorite_region").procedure = this.wrapProcedure(
      this.roomFavoriteRegionProcedure.bind(this),
    );
    this.requireChildWindow("home_region").procedure = this.wrapProcedure(this.homeRoomRegionProcedure.bind(this));
    this.requireChildWindow("settings_region").procedure = this.wrapProcedure(this.settingsRegionProcedure.bind(this));
    this.requireChildWindow("settings_container").visible =
      this._guestRoomData.ownerName === this._navigator.sessionData.userName;
    if (
      (this._navigator.context.configuration?.getBoolean("room.report.enabled") ?? false) &&
      this._guestRoomData.ownerName !== this._navigator.sessionData.userName
    ) {
      this.requireChildWindow("report_region").id = this._guestRoomData.ownerId;
      this.requireChildWindow("report_region").procedure = this.wrapProcedure(this.reportRegionProcedure.bind(this));
      this.requireChildWindow("report_region").visible = true;
      this.requireChildWindow("report_container").visible = true;
    } else {
      this.requireChildWindow("report_region").visible = false;
      this.requireChildWindow("report_container").visible = false;
    }
    this.requireChildWindow("midBottom_itemlist").arrangeListItems();
    this.requireChildWindow("favorite_icon").assetUri = `newnavigator_icon_fav_${this.roomIsFavorite ? "yes" : "no"}`;
    this.requireChildWindow("home_icon").assetUri = `newnavigator_icon_home_${this.roomIsHome ? "yes" : "no"}`;
    this.requireChildWindow("room_group_badge").visible = a;
    this.requireChildWindow("room_owner_region").visible = this._guestRoomData.showOwner;
    this.requireChildWindow("room_group_region").visible = a;
    this.requireChildWindow("room_group_owner_container").visible = a || this._guestRoomData.showOwner;
    if (a) {
      this.requireChildWindow("room_group_badge").widget.badgeId = this._guestRoomData.groupBadgeCode;
      this.requireChildWindow("group_name").caption = this._guestRoomData.groupName;
      this.requireChildWindow("group_name").id = this._guestRoomData.habboGroupId;
      this.requireChildWindow("room_group_region").id = this._guestRoomData.habboGroupId;
      this.requireChildWindow("room_group_region").procedure = this.wrapProcedure(this.groupLinkProcedure.bind(this));
      let d = this._navigator.getCachedGroupDetails(this._guestRoomData.habboGroupId);
      if (d) {
        if (d.isOwner) {
          this.setAssetUri(this.requireChildWindow("group_mode_admin"), "newnavigator_icon_group_owner");
        } else {
          if (d.isAdmin) {
            this.setAssetUri(this.requireChildWindow("group_mode_admin"), "newnavigator_icon_group_admin");
          } else {
            this.setAssetUri(this.requireChildWindow("group_mode_admin"), null);
          }
        }
        this.setAssetUri(
          this.requireChildWindow("group_mode_size"),
          `${this._navigator.imageLibraryBaseUrl}guilds/grouptype_icon_${d.type}.png`,
        );
        this.setAssetUri(
          this.requireChildWindow("group_mode_furnish"),
          d.membersCanDecorate ? `${this._navigator.imageLibraryBaseUrl}guilds/group_decorate_icon.png` : null,
        );
      } else {
        this.setAssetUri(this.requireChildWindow("group_mode_admin"), null);
        this.setAssetUri(this.requireChildWindow("group_mode_size"), null);
        this.setAssetUri(this.requireChildWindow("group_mode_furnish"), null);
      }
    } else {
      this.setAssetUri(this.requireChildWindow("group_mode_admin"), null);
      this.setAssetUri(this.requireChildWindow("group_mode_size"), null);
      this.setAssetUri(this.requireChildWindow("group_mode_furnish"), null);
    }
    let s = this._guestRoomData.roomAdExpiresInMin > 0;
    if (s) {
      let d = `${this._navigator.localization.getLocalizationWithParams("navigator.eventsettings.desc")}: ${this._guestRoomData.roomAdDescription}
`;
      this.requireChildWindow("event_name").caption =
        `${this._navigator.localization.getLocalizationWithParams("navigator.eventsettings.name")}: ${this._guestRoomData.roomAdName}`;
      d +=
        this._navigator.localization.getLocalizationWithParams("roomad.event.expiration_time") +
        FriendlyTime.getFriendlyTime(this._navigator.localization, this._guestRoomData.roomAdExpiresInMin * 60);
      this.requireChildWindow("event_desc").caption = d;
    }
    this.requireListItem(r, "event_info").visible = s;
    t.arrangeListItems();
    this._roomTags = [];
    let o = this.requireChildWindow("tag_list");
    o.destroyListItems();
    for (let d = 0; d < this._guestRoomData.tags.length; d++) {
      let c = this._guestRoomData.tags[d];
      this._roomTags.push(c);
      o.addListItem(this.getNewTagItem(c, d));
    }
    this.clearProperties();
    this.addProperty(
      "properties",
      "${navigator.roompopup.property.trading}",
      RoomTradingLevelEnum.getLocalizationKey(this._guestRoomData.tradeMode),
    );
    if (this._navigator.context.configuration?.getBoolean("room.ranking.enabled") ?? false) {
      this.addProperty("properties", "${navigator.roompopup.property.ranking}", this._guestRoomData.ranking.toString());
    }
    this.addProperty(
      "properties",
      "${navigator.roompopup.property.max_users}",
      this._guestRoomData.maxUserCount.toString(),
    );
    this.requireChildWindow("room_thumbnail").assetUri = "newnavigator_default_room";
    if (this._navigator.sessionData.isPerkAllowed(PerkEnum.NAVIGATOR_ROOM_THUMBNAIL_CAMERA)) {
      if (this._guestRoomData.officialRoomPicRef != null) {
        if (this._navigator.getBoolean("new.navigator.official.room.thumbnails.in.amazon")) {
          this.requireChildWindow("room_thumbnail").assetUri =
            this._navigator.getProperty("navigator.thumbnail.url_base") + this._guestRoomData.flatId + ".png";
        } else {
          this.requireChildWindow("room_thumbnail").assetUri =
            this._navigator.getProperty("image.library.url") + this._guestRoomData.officialRoomPicRef;
        }
      } else {
        this.requireChildWindow("room_thumbnail").assetUri =
          this._navigator.getProperty("navigator.thumbnail.url_base") + this._guestRoomData.flatId + ".png";
      }
    }
    r.arrangeListItems();
    e.arrangeListItems();
  }
  clearProperties() {
    this.requireChildWindow("properties").destroyListItems();
  }
  addProperty(e, t, r) {
    let a = this.requireChildWindow(e);
    let s = this._navigator.windowManager.buildFromXML(xmlFactory(this.requireAssetContent("property_xml")));
    this.requireChildOf(s, "property_name").caption = t;
    this.requireChildOf(s, "property_value").caption = r;
    a.addListItem(s);
  }
  getNewTagItem(e, t) {
    let r = this._navigator.windowManager.buildFromXML(xmlFactory(this.requireAssetContent("tag_xml")));
    let a = r.findChildByName("tag_region");
    a.id = t;
    a.procedure = this.wrapProcedure(this.tagRegionProcedure.bind(this));
    this.requireChildOf(r, "tag_text").caption = `#${e}`;
    return a;
  }
  createWindow() {
    this._window = this._navigator.windowManager.buildFromXML(
      xmlFactory(this.requireAssetContent("room_info_popup_bubble_xml")),
    );
  }
  ownerLinkProcedure(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      this._navigator.getExtendedProfile(t.id);
      this.destroy();
    }
  }
  groupLinkProcedure(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      this._navigator.getGuildInfo(t.id);
      this.destroy();
    }
  }
  reportRegionProcedure(e, t) {
    if (e.type === WindowMouseEvent.CLICK && this._guestRoomData) {
      this._navigator.habboHelp.reportRoom(
        this._guestRoomData.flatId,
        this._guestRoomData.roomName,
        this._guestRoomData.description,
      );
      this.destroy();
    }
  }
  tagRegionProcedure(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      this._navigator.performTagSearch(this._roomTags[t.id]);
      this.destroy();
    }
  }
  settingsRegionProcedure(e, t) {
    if (e.type === WindowMouseEvent.CLICK && this._guestRoomData) {
      this._navigator.legacyNavigator.roomSettingsCtrl.startRoomSettingsEditFromNavigator(
        this._guestRoomData.flatId,
        this._guestRoomData.habboGroupId,
      );
      this.destroy();
    }
  }
  roomFavoriteRegionProcedure(e, t) {
    if (!(e.type !== WindowMouseEvent.CLICK || !this._guestRoomData || !this._window)) {
      if (this.roomIsFavorite) {
        this._navigator.communication.connection.send(
          new DeleteFavouriteRoomMessageComposer(this._guestRoomData.flatId),
        );
        this.roomIsFavorite = false;
      } else {
        this._navigator.communication.connection.send(new AddFavouriteRoomMessageComposer(this._guestRoomData.flatId));
        this.roomIsFavorite = true;
      }
      this.requireChildWindow("favorite_icon").assetUri = `newnavigator_icon_fav_${this.roomIsFavorite ? "yes" : "no"}`;
    }
  }
  homeRoomRegionProcedure(e, t) {
    if (!(e.type !== WindowMouseEvent.CLICK || !this._guestRoomData || !this._window)) {
      if (!this.roomIsHome) {
        this._navigator.communication.connection.send(new UpdateHomeRoomMessageComposer(this._guestRoomData.flatId));
        this.roomIsHome = true;
      }
      this.requireChildWindow("home_icon").assetUri = `newnavigator_icon_home_${this.roomIsHome ? "yes" : "no"}`;
    }
  }
  destroy() {
    this._window?.destroy();
    this._window = null;
  }
  requireAssetContent(e) {
    let t = this._navigator.assets.getAssetByName(e);
    if (t == null) throw new Error(`Missing navigator asset: ${e}`);
    return t.content;
  }
  requireChildWindow(e) {
    if (this._window == null) throw new Error("Room info popup window has not been created yet.");
    let t = this._window.findChildByName(e);
    if (t == null) throw new Error(`Missing room info popup child: ${e}`);
    return t;
  }
  requireChildOf(e, t) {
    let r = e.findChildByName(t);
    if (r == null) throw new Error(`Missing room info popup child: ${t}`);
    return r;
  }
  requireListItem(e, t) {
    let r = e.getListItemByName(t);
    if (r == null) throw new Error(`Missing room info popup list item: ${t}`);
    return r;
  }
  setAssetUri(e, t) {
    e.assetUri = t;
  }
  wrapProcedure(e) {
    return e;
  }
};
