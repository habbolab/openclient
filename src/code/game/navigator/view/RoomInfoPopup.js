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
  constructor(navigator) {
    this._navigator = navigator;
  }
  show(isVisible) {
    if (isVisible) {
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
  showAt(isVisible, anchorX, anchorY) {
    let wasHidden = !this.visible;
    this.show(isVisible);
    if (isVisible && this._window) {
      let flashPoint = new FlashPoint(anchorX, anchorY - this._window.height / 2);
      if (
        (this._lastPosition.x !== flashPoint.x || this._lastPosition.y !== flashPoint.y) &&
        wasHidden &&
        this._guestRoomData
      ) {
        this._navigator.trackEventLog(
          "browse.openroominfo",
          "Results",
          this._guestRoomData.roomName,
          this._guestRoomData.flatId,
        );
      }
      this.position = flashPoint;
      this._window.activate();
    }
  }
  setData(guestRoomData) {
    if (this._guestRoomData == null || this._guestRoomData.flatId !== guestRoomData.flatId) {
      this._roomHomeAltered = false;
      this._roomFavoriteAltered = false;
    }
    this._guestRoomData = guestRoomData;
  }
  getGlobalRectangle(rectangle) {
    this._window?.getGlobalRectangle(rectangle);
  }
  refreshHomeState() {
    this._roomHomeAltered = false;
    if (this._window?.visible && this._guestRoomData != null) {
      this.requireChildWindow("home_icon").assetUri = `newnavigator_icon_home_${this.roomIsHome ? "yes" : "no"}`;
    }
  }
  set position(lastPosition) {
    if (this._window) {
      this._window.position = lastPosition;
      this._lastPosition = lastPosition;
    }
  }
  get roomIsHome() {
    return this._guestRoomData
      ? this._roomHomeAltered
        ? this._roomHomeAlteredValue
        : this._navigator.legacyNavigator.isRoomHome(this._guestRoomData.flatId)
      : false;
  }
  set roomIsHome(roomHomeAlteredValue) {
    this._roomHomeAltered = true;
    this._roomHomeAlteredValue = roomHomeAlteredValue;
  }
  get roomIsFavorite() {
    return this._guestRoomData
      ? this._roomFavoriteAltered
        ? this._roomFavoriteAlteredValue
        : this._navigator.legacyNavigator.isFavouriteRoom(this._guestRoomData.flatId)
      : false;
  }
  set roomIsFavorite(roomFavoriteAlteredValue) {
    this._roomFavoriteAltered = true;
    this._roomFavoriteAlteredValue = roomFavoriteAlteredValue;
  }
  populate() {
    if (!this._guestRoomData || !this._window) return;
    let mainContent = this.requireChildWindow("main_content");
    let headerContent = this.requireChildWindow("header_content");
    let bottomItemList = this.requireChildWindow("bottom_itemlist");
    let hasGroup = this._guestRoomData.groupBadgeCode !== "";
    this.requireChildWindow("room_owner_region").visible = this._guestRoomData.showOwner;
    this.requireChildWindow("room_group_region").visible = hasGroup;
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
    this.requireChildWindow("room_group_badge").visible = hasGroup;
    this.requireChildWindow("room_owner_region").visible = this._guestRoomData.showOwner;
    this.requireChildWindow("room_group_region").visible = hasGroup;
    this.requireChildWindow("room_group_owner_container").visible = hasGroup || this._guestRoomData.showOwner;
    if (hasGroup) {
      this.requireChildWindow("room_group_badge").widget.badgeId = this._guestRoomData.groupBadgeCode;
      this.requireChildWindow("group_name").caption = this._guestRoomData.groupName;
      this.requireChildWindow("group_name").id = this._guestRoomData.habboGroupId;
      this.requireChildWindow("room_group_region").id = this._guestRoomData.habboGroupId;
      this.requireChildWindow("room_group_region").procedure = this.wrapProcedure(this.groupLinkProcedure.bind(this));
      let cachedGroupDetails = this._navigator.getCachedGroupDetails(this._guestRoomData.habboGroupId);
      if (cachedGroupDetails) {
        if (cachedGroupDetails.isOwner) {
          this.setAssetUri(this.requireChildWindow("group_mode_admin"), "newnavigator_icon_group_owner");
        } else {
          if (cachedGroupDetails.isAdmin) {
            this.setAssetUri(this.requireChildWindow("group_mode_admin"), "newnavigator_icon_group_admin");
          } else {
            this.setAssetUri(this.requireChildWindow("group_mode_admin"), null);
          }
        }
        this.setAssetUri(
          this.requireChildWindow("group_mode_size"),
          `${this._navigator.imageLibraryBaseUrl}guilds/grouptype_icon_${cachedGroupDetails.type}.png`,
        );
        this.setAssetUri(
          this.requireChildWindow("group_mode_furnish"),
          cachedGroupDetails.membersCanDecorate
            ? `${this._navigator.imageLibraryBaseUrl}guilds/group_decorate_icon.png`
            : null,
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
    let hasRoomAd = this._guestRoomData.roomAdExpiresInMin > 0;
    if (hasRoomAd) {
      let eventDescription = `${this._navigator.localization.getLocalizationWithParams("navigator.eventsettings.desc")}: ${this._guestRoomData.roomAdDescription}
`;
      this.requireChildWindow("event_name").caption =
        `${this._navigator.localization.getLocalizationWithParams("navigator.eventsettings.name")}: ${this._guestRoomData.roomAdName}`;
      eventDescription +=
        this._navigator.localization.getLocalizationWithParams("roomad.event.expiration_time") +
        FriendlyTime.getFriendlyTime(this._navigator.localization, this._guestRoomData.roomAdExpiresInMin * 60);
      this.requireChildWindow("event_desc").caption = eventDescription;
    }
    this.requireListItem(bottomItemList, "event_info").visible = hasRoomAd;
    headerContent.arrangeListItems();
    this._roomTags = [];
    let tagList = this.requireChildWindow("tag_list");
    tagList.destroyListItems();
    for (let i = 0; i < this._guestRoomData.tags.length; i++) {
      let tag = this._guestRoomData.tags[i];
      this._roomTags.push(tag);
      tagList.addListItem(this.getNewTagItem(tag, i));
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
    bottomItemList.arrangeListItems();
    mainContent.arrangeListItems();
  }
  clearProperties() {
    this.requireChildWindow("properties").destroyListItems();
  }
  addProperty(listName, propertyName, propertyValue) {
    let propertyList = this.requireChildWindow(listName);
    let propertyItem = this._navigator.windowManager.buildFromXML(xmlFactory(this.requireAssetContent("property_xml")));
    this.requireChildOf(propertyItem, "property_name").caption = propertyName;
    this.requireChildOf(propertyItem, "property_value").caption = propertyValue;
    propertyList.addListItem(propertyItem);
  }
  getNewTagItem(tag, index) {
    let tagWindow = this._navigator.windowManager.buildFromXML(xmlFactory(this.requireAssetContent("tag_xml")));
    let childByName = tagWindow.findChildByName("tag_region");
    childByName.id = index;
    childByName.procedure = this.wrapProcedure(this.tagRegionProcedure.bind(this));
    this.requireChildOf(tagWindow, "tag_text").caption = `#${tag}`;
    return childByName;
  }
  createWindow() {
    this._window = this._navigator.windowManager.buildFromXML(
      xmlFactory(this.requireAssetContent("room_info_popup_bubble_xml")),
    );
  }
  ownerLinkProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._navigator.getExtendedProfile(windowModel.id);
      this.destroy();
    }
  }
  groupLinkProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._navigator.getGuildInfo(windowModel.id);
      this.destroy();
    }
  }
  reportRegionProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK && this._guestRoomData) {
      this._navigator.habboHelp.reportRoom(
        this._guestRoomData.flatId,
        this._guestRoomData.roomName,
        this._guestRoomData.description,
      );
      this.destroy();
    }
  }
  tagRegionProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._navigator.performTagSearch(this._roomTags[windowModel.id]);
      this.destroy();
    }
  }
  settingsRegionProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK && this._guestRoomData) {
      this._navigator.legacyNavigator.roomSettingsCtrl.startRoomSettingsEditFromNavigator(
        this._guestRoomData.flatId,
        this._guestRoomData.habboGroupId,
      );
      this.destroy();
    }
  }
  roomFavoriteRegionProcedure(windowEvent, windowModel) {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || !this._guestRoomData || !this._window)) {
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
  homeRoomRegionProcedure(windowEvent, windowModel) {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || !this._guestRoomData || !this._window)) {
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
  requireAssetContent(assetName) {
    let assetByName = this._navigator.assets.getAssetByName(assetName);
    if (assetByName == null) throw new Error(`Missing navigator asset: ${assetName}`);
    return assetByName.content;
  }
  requireChildWindow(childName) {
    if (this._window == null) throw new Error("Room info popup window has not been created yet.");
    let childByName = this._window.findChildByName(childName);
    if (childByName == null) throw new Error(`Missing room info popup child: ${childName}`);
    return childByName;
  }
  requireChildOf(parent, childName) {
    let childByName = parent.findChildByName(childName);
    if (childByName == null) throw new Error(`Missing room info popup child: ${childName}`);
    return childByName;
  }
  requireListItem(itemList, itemName) {
    let listItemByName = itemList.getListItemByName(itemName);
    if (listItemByName == null) throw new Error(`Missing room info popup list item: ${itemName}`);
    return listItemByName;
  }
  setAssetUri(window, assetUri) {
    window.assetUri = assetUri;
  }
  wrapProcedure(procedure) {
    return procedure;
  }
};
