var RoomInfoViewCtrl = class {
  static {
    __name(this, "RoomInfoViewCtrl");
  }
  _navigator;
  _guildInfoCtrl;
  _window = null;
  _tagRenderer;
  _embedExpanded = false;
  _visible = false;
  _raidProtectionSettingsController = null;
  constructor(navigator) {
    this._navigator = navigator;
    this._guildInfoCtrl = new GuildInfoCtrl(navigator);
    this._tagRenderer = new TagRenderer(navigator);
  }
  dispose() {
    if (this._raidProtectionSettingsController) {
      this._raidProtectionSettingsController.removeEventListener(
        RaidProtectionSettingsController.STATE_CHANGED,
        this.onRaidProtectionStateChanged,
      );
      this._raidProtectionSettingsController = null;
    }
    this._navigator = null;
    this._visible = false;
    this.hideWindow();
    this._tagRenderer?.dispose();
    this._tagRenderer = null;
    this._guildInfoCtrl?.dispose();
    this._guildInfoCtrl = null;
  }
  close() {
    if (this._window != null) {
      this._visible = false;
      this.hideWindow();
      this._navigator?.events.dispatchEvent?.(
        new FlashEvent(HabboRoomSettingsTrackingEvent.HABBO_ROOM_SETTINGS_TRACKING_EVENT_CLOSED),
      );
    }
  }
  reload() {
    if (this._visible) {
      this.refresh();
    }
  }
  toggle() {
    if (this._visible) {
      this._visible = false;
      this.hideWindow();
      return;
    }
    this._visible = true;
    this.refresh();
    this._window?.activate();
  }
  refreshButtons(guestRoomData) {
    if (this._navigator?.data.enteredGuestRoom == null || this._window == null) return;
    this.find("room_settings_button").visible = this._navigator.data.canEditRoomSettings;
    this.refreshRaidProtectionButton(guestRoomData);
    this.find("room_filter_button").visible =
      this._navigator.data.canEditRoomSettings && this._navigator.getBoolean("room.custom.filter.enabled");
    if (!this._navigator.getBoolean("room.report.enabled")) {
      let reportButton = this.find("room_report_button");
      if (reportButton != null) {
        reportButton.visible = false;
      }
    }
    this.refreshStaffPick();
    let muteAllButton = this.find("room_muteall_button");
    muteAllButton.visible =
      this._navigator.data.enteredGuestRoom.canMute && this._navigator.getBoolean("room_moderation.mute_all.enabled");
    muteAllButton.caption = guestRoomData.allInRoomMuted ? "${navigator.muteall_on}" : "${navigator.muteall_off}";
    let session = this._navigator.roomSessionManager.getSession(this._navigator.data.enteredGuestRoom.flatId);
    this.find("floor_plan_editor_button").visible =
      (session?.roomControllerLevel ?? 0) >= RoomControllerLevelEnum.ROOM_CONTROLLER;
    this.layoutButtons();
  }
  refreshRaidProtectionButton(guestRoomData) {
    this.find("raid_protection_settings_button").visible =
      this._raidProtectionSettingsController !== null &&
      this._raidProtectionSettingsController.isFeatureEnabled &&
      this._raidProtectionSettingsController.canManage(guestRoomData.flatId);
  }
  layoutButtons() {
    let buttonsContainer = this._window.findChildByName("buttons_cont");
    if (buttonsContainer != null) {
      NavigatorUtil.moveChildrenToColumn(
        buttonsContainer,
        [
          "room_settings_button",
          "raid_protection_settings_button",
          "room_filter_button",
          "floor_plan_editor_button",
          "staff_pick_button",
          "room_report_button",
          "room_muteall_button",
        ],
        0,
        3,
      );
      buttonsContainer.visible = NavigatorUtil.hasVisibleChildren(buttonsContainer);
      buttonsContainer.height = NavigatorUtil.getLowestPoint(buttonsContainer);
    }
  }
  refresh() {
    if (this._navigator?.data.enteredGuestRoom == null || this._tagRenderer == null) return;
    this._tagRenderer.useHashTags = true;
    this.prepareWindow();
    let content = this._window?.content;
    if (!(this._window == null || content == null)) {
      NavigatorUtil.hideChildren(content);
      this.refreshRoomDetails(this._navigator.data.enteredGuestRoom);
      this.refreshEmbed();
      this._guildInfoCtrl?.refresh(content, this._navigator.data.enteredGuestRoom);
      this.refreshButtons(this._navigator.data.enteredGuestRoom);
      this.layoutContent();
    }
  }
  onRaidProtectionStateChanged = __name(() => {
    if (!(this._window === null || this._navigator.data.enteredGuestRoom === null)) {
      this.refreshRaidProtectionButton(this._navigator.data.enteredGuestRoom);
      this.layoutButtons();
      this.layoutContent();
    }
  }, "onRaidProtectionStateChanged");
  layoutContent() {
    let content = this._window.content;
    NavigatorUtil.moveChildrenToColumn(
      content,
      ["room_details", "public_space_details", "guild_info", "embed_info", "buttons_cont"],
      0,
      3,
    );
    let guildInfo = this._window.findChildByName("guild_info");
    if (guildInfo != null) {
      guildInfo.x = 11;
    }
    this._window.height = NavigatorUtil.getLowestPoint(content) + 45;
  }
  onRaidProtectionSettingsClick = __name(() => {
    let enteredGuestRoom = this._navigator.data.enteredGuestRoom;
    if (enteredGuestRoom !== null) {
      this._navigator.windowManager.context.createLinkEvent("navigator/raidprotection/" + enteredGuestRoom.flatId);
      this.close();
    }
  }, "onRaidProtectionSettingsClick");
  isHome(guestRoomData) {
    return guestRoomData != null && guestRoomData.flatId === this._navigator?.data.homeRoomId;
  }
  refreshEmbed() {
    if (this._window == null || this._navigator == null) return;
    let embedInfo = this.find("embed_info");
    if (embedInfo == null) return;
    let boolean = this._navigator.getBoolean("embed.showInRoomInfo");
    if (!(this._navigator.data.enteredGuestRoom != null) || !boolean) {
      embedInfo.visible = false;
      return;
    }
    let embedInfoText = embedInfo.findChildByName("embed_info_txt");
    let embedSrcText = embedInfo.findChildByName("embed_src_txt");
    let embedInfoRegion = embedInfo.findChildByName("embed_info_region");
    if (!(embedInfoText == null || embedSrcText == null || embedInfoRegion == null)) {
      embedInfo.visible = true;
      if (this._embedExpanded) {
        embedSrcText.text = this.getEmbedData();
      }
      embedInfoText.visible = this._embedExpanded;
      embedSrcText.visible = this._embedExpanded;
      embedInfoRegion.visible = false;
      embedInfo.height = NavigatorUtil.getLowestPoint(embedInfo) + 5;
      embedInfoRegion.visible = true;
      embedInfoRegion.height = this._embedExpanded ? embedSrcText.y : embedInfo.height;
    }
  }
  refreshRoomDetails(guestRoomData) {
    if (this._window == null || this._navigator == null || this._tagRenderer == null) return;
    let roomDetails = this.find("room_details");
    if (roomDetails == null) return;
    let roomName = this.find("room_name");
    if (roomName == null) return;
    roomName.text = guestRoomData.roomName;
    roomName.height = roomName.textHeight + 5;
    let ownerName = this.find("owner_name");
    let ownerNameContainer = this.find("owner_name_cont");
    if (ownerName != null && ownerNameContainer != null) {
      if (guestRoomData.showOwner && guestRoomData.ownerId > 0) {
        ownerNameContainer.visible = true;
        ownerName.visible = true;
        ownerName.text = guestRoomData.ownerName;
        ExtendedProfileIcon.setUserInfoState(false, roomDetails);
      } else {
        ownerNameContainer.visible = false;
      }
    }
    let roomDescription = this.find("room_desc");
    this._tagRenderer.refreshTags(roomDetails, guestRoomData.tags);
    if (roomDescription != null) {
      roomDescription.text = guestRoomData.description;
      roomDescription.visible = false;
      if (guestRoomData.description !== "") {
        roomDescription.height = roomDescription.textHeight + 5;
        roomDescription.visible = true;
      }
    }
    this.find("rating_region").visible = this._navigator.data.canRate;
    let ratingText = this.find("rating_txt");
    if (ratingText != null) {
      ratingText.text = `${this._navigator.data.currentRoomRating}`;
      let ratingRegion = this.find("rating_region");
      ratingRegion.x = ratingText.x + ratingText.width + 5;
    }
    this.find("ranking_cont").visible = guestRoomData.ranking > 0;
    let rankingText = this.find("ranking_txt");
    if (rankingText != null) {
      rankingText.text = `${guestRoomData.ranking}`;
    }
    this._navigator.refreshButton(roomDetails, "home", this.isHome(guestRoomData), null, 0);
    this.find("make_home_region").visible = !this.isHome(guestRoomData);
    this.find("make_favourite_region").visible =
      !this._navigator.data.currentRoomOwner && !this._navigator.data.isCurrentRoomFavourite();
    this.find("favourite_region").visible =
      !this._navigator.data.currentRoomOwner && this._navigator.data.isCurrentRoomFavourite();
    this.find("floor_plan_editor_button").visible = this._navigator.data.canEditRoomSettings;
    NavigatorUtil.moveChildrenToColumn(
      roomDetails,
      [
        "room_name",
        "owner_name_cont",
        "rating_cont",
        "ranking_cont",
        "padding_cont",
        "tags",
        "room_desc",
        "thumbnail_container",
      ],
      roomName.y,
      0,
    );
    roomDetails.visible = true;
    roomDetails.height = NavigatorUtil.getLowestPoint(roomDetails);
  }
  refreshStaffPick(toggled = false) {
    if (this._window == null || this._navigator == null) return;
    let staffPickButton = this._window.findChildByName("staff_pick_button");
    if (staffPickButton == null) return;
    if (!this._navigator.data.roomPicker) {
      staffPickButton.visible = false;
      return;
    }
    staffPickButton.visible = true;
    let staffPicked = toggled
      ? !this._navigator.data.currentRoomIsStaffPick
      : this._navigator.data.currentRoomIsStaffPick;
    staffPickButton.caption = this._navigator.getText(
      staffPicked ? "navigator.staffpicks.unpick" : "navigator.staffpicks.pick",
    );
  }
  prepareWindow() {
    this._visible = true;
    if (this._raidProtectionSettingsController === null) {
      this._raidProtectionSettingsController = this._navigator.raidProtectionSettingsController;
      this._raidProtectionSettingsController?.addEventListener(
        RaidProtectionSettingsController.STATE_CHANGED,
        this.onRaidProtectionStateChanged,
      );
    }
    if (this._window != null || this._navigator == null) return;
    this._window = this._navigator.getXmlWindow("iro_room_details_framed");
    if (this._window == null) throw new Error("Failed to build iro_room_details_framed");
    this._window.center();
    this.addMouseClickListener(this.find("make_favourite_region"), this.onAddFavouriteClick);
    this.addMouseClickListener(this.find("favourite_region"), this.onRemoveFavouriteClick);
    this.addMouseClickListener(this.find("room_settings_button"), this.onRoomSettingsClick);
    this.addMouseClickListener(this.find("raid_protection_settings_button"), this.onRaidProtectionSettingsClick);
    this.addMouseClickListener(this.find("room_filter_button"), this.onRoomFilterButtonClick);
    this.addMouseClickListener(this.find("floor_plan_editor_button"), this.onFloorPlanEditorButtonClick);
    this.addMouseClickListener(this.find("room_muteall_button"), this.onMuteAllClick);
    this.addMouseClickListener(this.find("make_home_region"), this.onMakeHomeClick);
    this.addMouseClickListener(this.find("remove_rights_region"), this.onRemoveRights);
    this.addMouseClickListener(this.find("embed_src_txt"), this.onEmbedSrcClick);
    this.addMouseClickListener(this.find("staff_pick_button"), this.onStaffPick);
    this.addMouseClickListener(this.find("room_report_button"), this.onRoomReport);
    this._navigator.refreshButton(
      this.find("remove_rights_region"),
      "remove_rights",
      this._navigator.hasRoomRightsButIsNotOwner(this._navigator.data.enteredGuestRoom?.flatId ?? 0),
      null,
      0,
    );
    this._navigator.refreshButton(this.find("make_home_region"), "make_home", true, null, 0);
    this._navigator.refreshButton(this.find("favourite_region"), "favourite", true, null, 0);
    this._navigator.refreshButton(this.find("make_favourite_region"), "make_favourite", true, null, 0);
    this._navigator.refreshButton(this.find("embed_info"), "icon_weblink", true, null, 0);
    this._window.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onCloseButtonClick);
    let ownerNameContainer = this._window.findChildByName("owner_name_cont");
    if (ownerNameContainer != null) {
      ownerNameContainer.procedure = this.onOwnerName;
      NavigatorUtil.layoutChildrenInArea(ownerNameContainer, 1e3, 10, 2, 5);
    }
    this.setupLabelAndValue("rating_cont", "rating_caption", "rating_txt");
    this.setupLabelAndValue("ranking_cont", "ranking_caption", "ranking_txt");
    let embedInfo = this.find("embed_info");
    let embedInfoText = this.find("embed_info_txt");
    if (embedInfo != null && embedInfoText != null) {
      embedInfoText.height = embedInfoText.textHeight + 5;
      NavigatorUtil.moveChildrenToColumn(embedInfo, ["embed_info_txt", "embed_src_txt"], embedInfoText.y, 2);
      embedInfo.height = NavigatorUtil.getLowestPoint(embedInfo) + 5;
      embedInfo.findChildByName("embed_info_region")?.setParamFlag?.(0, false);
      let embedInfoRegion = embedInfo.findChildByName("embed_info_region");
      if (embedInfoRegion != null) {
        embedInfoRegion.procedure = this.onEmbedInfo;
      }
    }
    if (this._navigator.sessionData.isPerkAllowed(PerkEnum.NAVIGATOR_ROOM_THUMBNAIL_CAMERA)) {
      let addThumbnailRegion = this.find("add_thumbnail_region");
      addThumbnailRegion.visible = this._navigator.data.canEditRoomSettings;
      if (this._navigator.data.canEditRoomSettings) {
        this.addMouseClickListener(addThumbnailRegion, this.onAddRoomThumbnail);
      }
      let thumbnailImage = this._window.findChildByName("thumbnail_image");
      if (thumbnailImage != null && this._navigator.data.enteredGuestRoom != null) {
        let thumbnailUri = "";
        if (this._navigator.data.enteredGuestRoom.officialRoomPicRef != null) {
          if (this._navigator.getBoolean("new.navigator.official.room.thumbnails.in.amazon")) {
            thumbnailUri = `${this._navigator.getProperty("navigator.thumbnail.url_base")}${this._navigator.data.enteredGuestRoom.flatId}.png`;
          } else {
            thumbnailUri = `${this._navigator.getProperty("image.library.url")}${this._navigator.data.enteredGuestRoom.officialRoomPicRef}`;
          }
        } else {
          thumbnailUri = `${this._navigator.getProperty("navigator.thumbnail.url_base")}${this._navigator.data.enteredGuestRoom.flatId}.png`;
        }
        thumbnailImage.assetUri = thumbnailUri;
      }
    } else this.find("thumbnail_container").visible = false;
  }
  setupLabelAndValue(containerName, captionName, valueName) {
    let container = this.find(containerName);
    let captionWindow = container?.findChildByName(captionName);
    if (!(container == null || captionWindow == null)) {
      captionWindow.width = captionWindow.textWidth;
      NavigatorUtil.moveChildrenToRow(container, [captionName, valueName], captionWindow.x, captionWindow.y, 3);
    }
  }
  addMouseClickListener(windowModel, callback) {
    windowModel?.addEventListener(WindowMouseEvent.CLICK, callback);
  }
  find(name) {
    let element = this._window?.findChildByName(name) ?? null;
    if (element == null) throw new Error(`Window element with name: ${name} cannot be found!`);
    return element;
  }
  onAddFavouriteClick = __name((event) => {
    if (this._navigator?.data.enteredGuestRoom != null) {
      if (this._navigator.data.isFavouritesFull()) {
        new NavigatorSimpleAlertView(
          this._navigator,
          "${navigator.favouritesfull.title}",
          "${navigator.favouritesfull.body}",
        ).show();
        return;
      }
      this._navigator.trackGoogle("roomInfo", "addFavourite");
      this._navigator.send(new AddFavouriteRoomMessageComposer(this._navigator.data.enteredGuestRoom.flatId));
    }
  }, "onAddFavouriteClick");
  onRemoveFavouriteClick = __name((event) => {
    if (this._navigator?.data.enteredGuestRoom != null) {
      this._navigator.trackGoogle("roomInfo", "removeFavourite");
      this._navigator.send(new DeleteFavouriteRoomMessageComposer(this._navigator.data.enteredGuestRoom.flatId));
    }
  }, "onRemoveFavouriteClick");
  onRoomSettingsClick = __name((event) => {
    let enteredGuestRoom = this._navigator?.data.enteredGuestRoom ?? null;
    if (enteredGuestRoom != null) {
      this._navigator?.trackGoogle("roomInfo", "editRoomSettings");
      (this.habboNavigator?.roomSettingsCtrl ?? null)?.startRoomSettingsEdit(enteredGuestRoom.flatId);
      this.close();
    }
  }, "onRoomSettingsClick");
  onRoomFilterButtonClick = __name((event) => {
    let enteredGuestRoom = this._navigator?.data.enteredGuestRoom ?? null;
    if (enteredGuestRoom != null) {
      this._navigator?.trackGoogle("roomInfo", "editRoomFilter");
      (this.habboNavigator?.roomFilterCtrl ?? null)?.startRoomFilterEdit(enteredGuestRoom.flatId);
      this.close();
    }
  }, "onRoomFilterButtonClick");
  onFloorPlanEditorButtonClick = __name((event) => {
    this._navigator?.trackGoogle("roomInfo", "floorPlanEditor");
    this._navigator?.windowManager.displayFloorPlanEditor();
    this.close();
  }, "onFloorPlanEditorButtonClick");
  onMuteAllClick = __name((event) => {
    this._navigator?.send(new MuteAllInRoomComposer());
  }, "onMuteAllClick");
  onMakeHomeClick = __name((event) => {
    let enteredGuestRoom = this._navigator?.data.enteredGuestRoom ?? null;
    if (enteredGuestRoom != null) {
      this._navigator?.trackGoogle("roomInfo", "makeHome");
      this._navigator?.send(new UpdateHomeRoomMessageComposer(enteredGuestRoom.flatId));
    }
  }, "onMakeHomeClick");
  onCloseButtonClick = __name((event) => {
    this.hideInfo();
  }, "onCloseButtonClick");
  onRemoveRights = __name((event) => {
    let enteredGuestRoomData = this._navigator?.enteredGuestRoomData ?? null;
    if (enteredGuestRoomData != null) {
      this._navigator?.removeRoomRights(enteredGuestRoomData.flatId);
      this.find("remove_rights_region").visible = false;
    }
  }, "onRemoveRights");
  onStaffPick = __name((event) => {
    if (this._navigator?.data.enteredGuestRoom != null) {
      this.refreshStaffPick(true);
      this._navigator.send(
        new ToggleStaffPickMessageComposer(
          this._navigator.data.enteredGuestRoom.flatId,
          this._navigator.data.currentRoomIsStaffPick,
        ),
      );
    }
  }, "onStaffPick");
  onRoomReport = __name((event) => {
    let enteredGuestRoom = this._navigator?.data.enteredGuestRoom ?? null;
    if (enteredGuestRoom != null) {
      this._navigator?.trackGoogle("roomInfo", "reportRoom");
      this.habboNavigator?.habboHelp?.reportRoom(
        enteredGuestRoom.flatId,
        enteredGuestRoom.roomName,
        enteredGuestRoom.description,
      );
      this.close();
    }
  }, "onRoomReport");
  onEmbedSrcClick = __name((event) => {
    let embedSrcText = this.find("embed_src_txt");
    if (embedSrcText != null) {
      embedSrcText.setSelection(0, embedSrcText.text.length);
      this._navigator?.trackGoogle("roomInfo", "embedSrc");
    }
  }, "onEmbedSrcClick");
  onAddRoomThumbnail = __name((event) => {
    let habboNavigator = this.habboNavigator;
    let enteredGuestRoom = this._navigator?.data.enteredGuestRoom ?? null;
    if (habboNavigator == null || enteredGuestRoom == null) return;
    habboNavigator.windowManager.context?.createLinkEvent("roomThumbnailCamera/open");
    this.close();
    let thumbnailAsset = `${habboNavigator.getProperty("navigator.thumbnail.url_base")}${enteredGuestRoom.flatId}.png`;
    habboNavigator.windowManager.resourceManager?.removeAsset(thumbnailAsset);
    habboNavigator.trackGoogle("roomInfo", "addThumbnail");
  }, "onAddRoomThumbnail");
  hideInfo() {
    this.hideWindow();
    this._visible = false;
  }
  getEmbedData() {
    let roomType = "";
    let roomId = "";
    if (this._navigator?.data.enteredGuestRoom != null) {
      roomType = "private";
      roomId = `${this._navigator.data.enteredGuestRoom.flatId}`;
    }
    let property = this._navigator?.getProperty("user.hash") ?? "";
    this._navigator?.registerParameter("navigator.embed.src", "roomType", roomType);
    this._navigator?.registerParameter("navigator.embed.src", "embedCode", property);
    this._navigator?.registerParameter("navigator.embed.src", "roomId", roomId);
    return this._navigator?.getText("navigator.embed.src") ?? "";
  }
  onEmbedInfo = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._embedExpanded = !this._embedExpanded;
      this.refresh();
    }
  }, "onEmbedInfo");
  onOwnerName = __name((event, target) => {
    ExtendedProfileIcon.onEntry(event, target);
    !(event.type !== WindowMouseEvent.CLICK || this._navigator?.data.enteredGuestRoom == null) &&
      (this._navigator.trackGoogle("roomInfo", "extendedProfile"),
      this._navigator.trackGoogle("extendedProfile", "navigator_roomInfo"),
      this._navigator.send(new GetExtendedProfileMessageComposer(this._navigator.data.enteredGuestRoom.ownerId)));
  }, "onOwnerName");
  get habboNavigator() {
    return this._navigator;
  }
  hideWindow() {
    this._window?.dispose();
    this._window = null;
  }
};
