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
      let a = this.find("room_report_button");
      if (a != null) {
        a.visible = false;
      }
    }
    this.refreshStaffPick();
    let t = this.find("room_muteall_button");
    t.visible =
      this._navigator.data.enteredGuestRoom.canMute && this._navigator.getBoolean("room_moderation.mute_all.enabled");
    t.caption = guestRoomData.allInRoomMuted ? "${navigator.muteall_on}" : "${navigator.muteall_off}";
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
    let childByName = this._window.findChildByName("buttons_cont");
    if (childByName != null) {
      NavigatorUtil.moveChildrenToColumn(
        childByName,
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
      childByName.visible = NavigatorUtil.hasVisibleChildren(childByName);
      childByName.height = NavigatorUtil.getLowestPoint(childByName);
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
    let childByName = this._window.findChildByName("guild_info");
    if (childByName != null) {
      childByName.x = 11;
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
    let e = this.find("embed_info");
    if (e == null) return;
    let boolean = this._navigator.getBoolean("embed.showInRoomInfo");
    if (!(this._navigator.data.enteredGuestRoom != null) || !boolean) {
      e.visible = false;
      return;
    }
    let childByName = e.findChildByName("embed_info_txt");
    let childByName2 = e.findChildByName("embed_src_txt");
    let childByName3 = e.findChildByName("embed_info_region");
    if (!(childByName == null || childByName2 == null || childByName3 == null)) {
      e.visible = true;
      if (this._embedExpanded) {
        childByName2.text = this.getEmbedData();
      }
      childByName.visible = this._embedExpanded;
      childByName2.visible = this._embedExpanded;
      childByName3.visible = false;
      e.height = NavigatorUtil.getLowestPoint(e) + 5;
      childByName3.visible = true;
      childByName3.height = this._embedExpanded ? childByName2.y : e.height;
    }
  }
  refreshRoomDetails(guestRoomData) {
    if (this._window == null || this._navigator == null || this._tagRenderer == null) return;
    let t = this.find("room_details");
    if (t == null) return;
    let r = this.find("room_name");
    if (r == null) return;
    r.text = guestRoomData.roomName;
    r.height = r.textHeight + 5;
    let a = this.find("owner_name");
    let s = this.find("owner_name_cont");
    if (a != null && s != null) {
      if (guestRoomData.showOwner && guestRoomData.ownerId > 0) {
        s.visible = true;
        a.visible = true;
        a.text = guestRoomData.ownerName;
        ExtendedProfileIcon.setUserInfoState(false, t);
      } else {
        s.visible = false;
      }
    }
    let o = this.find("room_desc");
    this._tagRenderer.refreshTags(t, guestRoomData.tags);
    if (o != null) {
      o.text = guestRoomData.description;
      o.visible = false;
      if (guestRoomData.description !== "") {
        o.height = o.textHeight + 5;
        o.visible = true;
      }
    }
    this.find("rating_region").visible = this._navigator.data.canRate;
    let d = this.find("rating_txt");
    if (d != null) {
      d.text = `${this._navigator.data.currentRoomRating}`;
      let f = this.find("rating_region");
      f.x = d.x + d.width + 5;
    }
    this.find("ranking_cont").visible = guestRoomData.ranking > 0;
    let c = this.find("ranking_txt");
    if (c != null) {
      c.text = `${guestRoomData.ranking}`;
    }
    this._navigator.refreshButton(t, "home", this.isHome(guestRoomData), null, 0);
    this.find("make_home_region").visible = !this.isHome(guestRoomData);
    this.find("make_favourite_region").visible =
      !this._navigator.data.currentRoomOwner && !this._navigator.data.isCurrentRoomFavourite();
    this.find("favourite_region").visible =
      !this._navigator.data.currentRoomOwner && this._navigator.data.isCurrentRoomFavourite();
    this.find("floor_plan_editor_button").visible = this._navigator.data.canEditRoomSettings;
    NavigatorUtil.moveChildrenToColumn(
      t,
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
      r.y,
      0,
    );
    t.visible = true;
    t.height = NavigatorUtil.getLowestPoint(t);
  }
  refreshStaffPick(e = false) {
    if (this._window == null || this._navigator == null) return;
    let childByName = this._window.findChildByName("staff_pick_button");
    if (childByName == null) return;
    if (!this._navigator.data.roomPicker) {
      childByName.visible = false;
      return;
    }
    childByName.visible = true;
    let r = e ? !this._navigator.data.currentRoomIsStaffPick : this._navigator.data.currentRoomIsStaffPick;
    childByName.caption = this._navigator.getText(r ? "navigator.staffpicks.unpick" : "navigator.staffpicks.pick");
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
    let childByName = this._window.findChildByName("owner_name_cont");
    if (childByName != null) {
      childByName.procedure = this.onOwnerName;
      NavigatorUtil.layoutChildrenInArea(childByName, 1e3, 10, 2, 5);
    }
    this.setupLabelAndValue("rating_cont", "rating_caption", "rating_txt");
    this.setupLabelAndValue("ranking_cont", "ranking_caption", "ranking_txt");
    let t = this.find("embed_info");
    let r = this.find("embed_info_txt");
    if (t != null && r != null) {
      r.height = r.textHeight + 5;
      NavigatorUtil.moveChildrenToColumn(t, ["embed_info_txt", "embed_src_txt"], r.y, 2);
      t.height = NavigatorUtil.getLowestPoint(t) + 5;
      t.findChildByName("embed_info_region")?.setParamFlag?.(0, false);
      let childByName = t.findChildByName("embed_info_region");
      if (childByName != null) {
        childByName.procedure = this.onEmbedInfo;
      }
    }
    if (this._navigator.sessionData.isPerkAllowed(PerkEnum.NAVIGATOR_ROOM_THUMBNAIL_CAMERA)) {
      let a = this.find("add_thumbnail_region");
      a.visible = this._navigator.data.canEditRoomSettings;
      if (this._navigator.data.canEditRoomSettings) {
        this.addMouseClickListener(a, this.onAddRoomThumbnail);
      }
      let childByName = this._window.findChildByName("thumbnail_image");
      if (childByName != null && this._navigator.data.enteredGuestRoom != null) {
        let o = "";
        if (this._navigator.data.enteredGuestRoom.officialRoomPicRef != null) {
          if (this._navigator.getBoolean("new.navigator.official.room.thumbnails.in.amazon")) {
            o = `${this._navigator.getProperty("navigator.thumbnail.url_base")}${this._navigator.data.enteredGuestRoom.flatId}.png`;
          } else {
            o = `${this._navigator.getProperty("image.library.url")}${this._navigator.data.enteredGuestRoom.officialRoomPicRef}`;
          }
        } else {
          o = `${this._navigator.getProperty("navigator.thumbnail.url_base")}${this._navigator.data.enteredGuestRoom.flatId}.png`;
        }
        childByName.assetUri = o;
      }
    } else this.find("thumbnail_container").visible = false;
  }
  setupLabelAndValue(e, t, r) {
    let a = this.find(e);
    let childByName = a?.findChildByName(t);
    if (!(a == null || childByName == null)) {
      childByName.width = childByName.textWidth;
      NavigatorUtil.moveChildrenToRow(a, [t, r], childByName.x, childByName.y, 3);
    }
  }
  addMouseClickListener(windowModel, callback) {
    windowModel?.addEventListener(WindowMouseEvent.CLICK, callback);
  }
  find(e) {
    let childByName = this._window?.findChildByName(e) ?? null;
    if (childByName == null) throw new Error(`Window element with name: ${e} cannot be found!`);
    return childByName;
  }
  onAddFavouriteClick = __name((e) => {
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
  onRemoveFavouriteClick = __name((e) => {
    if (this._navigator?.data.enteredGuestRoom != null) {
      this._navigator.trackGoogle("roomInfo", "removeFavourite");
      this._navigator.send(new DeleteFavouriteRoomMessageComposer(this._navigator.data.enteredGuestRoom.flatId));
    }
  }, "onRemoveFavouriteClick");
  onRoomSettingsClick = __name((e) => {
    let enteredGuestRoom = this._navigator?.data.enteredGuestRoom ?? null;
    if (enteredGuestRoom != null) {
      this._navigator?.trackGoogle("roomInfo", "editRoomSettings");
      (this.habboNavigator?.roomSettingsCtrl ?? null)?.startRoomSettingsEdit(enteredGuestRoom.flatId);
      this.close();
    }
  }, "onRoomSettingsClick");
  onRoomFilterButtonClick = __name((e) => {
    let enteredGuestRoom = this._navigator?.data.enteredGuestRoom ?? null;
    if (enteredGuestRoom != null) {
      this._navigator?.trackGoogle("roomInfo", "editRoomFilter");
      (this.habboNavigator?.roomFilterCtrl ?? null)?.startRoomFilterEdit(enteredGuestRoom.flatId);
      this.close();
    }
  }, "onRoomFilterButtonClick");
  onFloorPlanEditorButtonClick = __name((e) => {
    this._navigator?.trackGoogle("roomInfo", "floorPlanEditor");
    this._navigator?.windowManager.displayFloorPlanEditor();
    this.close();
  }, "onFloorPlanEditorButtonClick");
  onMuteAllClick = __name((e) => {
    this._navigator?.send(new MuteAllInRoomComposer());
  }, "onMuteAllClick");
  onMakeHomeClick = __name((e) => {
    let enteredGuestRoom = this._navigator?.data.enteredGuestRoom ?? null;
    if (enteredGuestRoom != null) {
      this._navigator?.trackGoogle("roomInfo", "makeHome");
      this._navigator?.send(new UpdateHomeRoomMessageComposer(enteredGuestRoom.flatId));
    }
  }, "onMakeHomeClick");
  onCloseButtonClick = __name((e) => {
    this.hideInfo();
  }, "onCloseButtonClick");
  onRemoveRights = __name((e) => {
    let enteredGuestRoomData = this._navigator?.enteredGuestRoomData ?? null;
    if (enteredGuestRoomData != null) {
      this._navigator?.removeRoomRights(enteredGuestRoomData.flatId);
      this.find("remove_rights_region").visible = false;
    }
  }, "onRemoveRights");
  onStaffPick = __name((e) => {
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
  onRoomReport = __name((e) => {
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
  onEmbedSrcClick = __name((e) => {
    let t = this.find("embed_src_txt");
    if (t != null) {
      t.setSelection(0, t.text.length);
      this._navigator?.trackGoogle("roomInfo", "embedSrc");
    }
  }, "onEmbedSrcClick");
  onAddRoomThumbnail = __name((e) => {
    let habboNavigator = this.habboNavigator;
    let enteredGuestRoom = this._navigator?.data.enteredGuestRoom ?? null;
    if (habboNavigator == null || enteredGuestRoom == null) return;
    habboNavigator.windowManager.context?.createLinkEvent("roomThumbnailCamera/open");
    this.close();
    let a = `${habboNavigator.getProperty("navigator.thumbnail.url_base")}${enteredGuestRoom.flatId}.png`;
    habboNavigator.windowManager.resourceManager?.removeAsset(a);
    habboNavigator.trackGoogle("roomInfo", "addThumbnail");
  }, "onAddRoomThumbnail");
  hideInfo() {
    this.hideWindow();
    this._visible = false;
  }
  getEmbedData() {
    let e = "";
    let t = "";
    if (this._navigator?.data.enteredGuestRoom != null) {
      e = "private";
      t = `${this._navigator.data.enteredGuestRoom.flatId}`;
    }
    let property = this._navigator?.getProperty("user.hash") ?? "";
    this._navigator?.registerParameter("navigator.embed.src", "roomType", e);
    this._navigator?.registerParameter("navigator.embed.src", "embedCode", property);
    this._navigator?.registerParameter("navigator.embed.src", "roomId", t);
    return this._navigator?.getText("navigator.embed.src") ?? "";
  }
  onEmbedInfo = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._embedExpanded = !this._embedExpanded;
      this.refresh();
    }
  }, "onEmbedInfo");
  onOwnerName = __name((e, t) => {
    ExtendedProfileIcon.onEntry(e, t);
    !(e.type !== WindowMouseEvent.CLICK || this._navigator?.data.enteredGuestRoom == null) &&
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
