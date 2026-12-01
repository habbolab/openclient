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
  constructor(e) {
    this._navigator = e;
    this._guildInfoCtrl = new GuildInfoCtrl(e);
    this._tagRenderer = new TagRenderer(e);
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
  refreshButtons(e) {
    if (this._navigator?.data.enteredGuestRoom == null || this._window == null) return;
    this.find("room_settings_button").visible = this._navigator.data.canEditRoomSettings;
    this.refreshRaidProtectionButton(e);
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
    t.caption = e.allInRoomMuted ? "${navigator.muteall_on}" : "${navigator.muteall_off}";
    let r = this._navigator.roomSessionManager.getSession(this._navigator.data.enteredGuestRoom.flatId);
    this.find("floor_plan_editor_button").visible =
      (r?.roomControllerLevel ?? 0) >= RoomControllerLevelEnum.ROOM_CONTROLLER;
    this.layoutButtons();
  }
  refreshRaidProtectionButton(e) {
    this.find("raid_protection_settings_button").visible =
      this._raidProtectionSettingsController !== null &&
      this._raidProtectionSettingsController.isFeatureEnabled &&
      this._raidProtectionSettingsController.canManage(e.flatId);
  }
  layoutButtons() {
    let e = this._window.findChildByName("buttons_cont");
    if (e != null) {
      NavigatorUtil.moveChildrenToColumn(
        e,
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
      e.visible = NavigatorUtil.hasVisibleChildren(e);
      e.height = NavigatorUtil.getLowestPoint(e);
    }
  }
  refresh() {
    if (this._navigator?.data.enteredGuestRoom == null || this._tagRenderer == null) return;
    this._tagRenderer.useHashTags = true;
    this.prepareWindow();
    let e = this._window?.content;
    if (!(this._window == null || e == null)) {
      NavigatorUtil.hideChildren(e);
      this.refreshRoomDetails(this._navigator.data.enteredGuestRoom);
      this.refreshEmbed();
      this._guildInfoCtrl?.refresh(e, this._navigator.data.enteredGuestRoom);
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
    let e = this._window.content;
    NavigatorUtil.moveChildrenToColumn(
      e,
      ["room_details", "public_space_details", "guild_info", "embed_info", "buttons_cont"],
      0,
      3,
    );
    let t = this._window.findChildByName("guild_info");
    if (t != null) {
      t.x = 11;
    }
    this._window.height = NavigatorUtil.getLowestPoint(e) + 45;
  }
  onRaidProtectionSettingsClick = __name(() => {
    let e = this._navigator.data.enteredGuestRoom;
    if (e !== null) {
      this._navigator.windowManager.context.createLinkEvent("navigator/raidprotection/" + e.flatId);
      this.close();
    }
  }, "onRaidProtectionSettingsClick");
  isHome(e) {
    return e != null && e.flatId === this._navigator?.data.homeRoomId;
  }
  refreshEmbed() {
    if (this._window == null || this._navigator == null) return;
    let e = this.find("embed_info");
    if (e == null) return;
    let t = this._navigator.getBoolean("embed.showInRoomInfo");
    if (!(this._navigator.data.enteredGuestRoom != null) || !t) {
      e.visible = false;
      return;
    }
    let a = e.findChildByName("embed_info_txt");
    let s = e.findChildByName("embed_src_txt");
    let o = e.findChildByName("embed_info_region");
    if (!(a == null || s == null || o == null)) {
      e.visible = true;
      if (this._embedExpanded) {
        s.text = this.getEmbedData();
      }
      a.visible = this._embedExpanded;
      s.visible = this._embedExpanded;
      o.visible = false;
      e.height = NavigatorUtil.getLowestPoint(e) + 5;
      o.visible = true;
      o.height = this._embedExpanded ? s.y : e.height;
    }
  }
  refreshRoomDetails(e) {
    if (this._window == null || this._navigator == null || this._tagRenderer == null) return;
    let t = this.find("room_details");
    if (t == null) return;
    let r = this.find("room_name");
    if (r == null) return;
    r.text = e.roomName;
    r.height = r.textHeight + 5;
    let a = this.find("owner_name");
    let s = this.find("owner_name_cont");
    if (a != null && s != null) {
      if (e.showOwner && e.ownerId > 0) {
        s.visible = true;
        a.visible = true;
        a.text = e.ownerName;
        ExtendedProfileIcon.setUserInfoState(false, t);
      } else {
        s.visible = false;
      }
    }
    let o = this.find("room_desc");
    this._tagRenderer.refreshTags(t, e.tags);
    if (o != null) {
      o.text = e.description;
      o.visible = false;
      if (e.description !== "") {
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
    this.find("ranking_cont").visible = e.ranking > 0;
    let c = this.find("ranking_txt");
    if (c != null) {
      c.text = `${e.ranking}`;
    }
    this._navigator.refreshButton(t, "home", this.isHome(e), null, 0);
    this.find("make_home_region").visible = !this.isHome(e);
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
    let t = this._window.findChildByName("staff_pick_button");
    if (t == null) return;
    if (!this._navigator.data.roomPicker) {
      t.visible = false;
      return;
    }
    t.visible = true;
    let r = e ? !this._navigator.data.currentRoomIsStaffPick : this._navigator.data.currentRoomIsStaffPick;
    t.caption = this._navigator.getText(r ? "navigator.staffpicks.unpick" : "navigator.staffpicks.pick");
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
    let e = this._window.findChildByName("owner_name_cont");
    if (e != null) {
      e.procedure = this.onOwnerName;
      NavigatorUtil.layoutChildrenInArea(e, 1e3, 10, 2, 5);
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
      let a = t.findChildByName("embed_info_region");
      if (a != null) {
        a.procedure = this.onEmbedInfo;
      }
    }
    if (this._navigator.sessionData.isPerkAllowed(PerkEnum.NAVIGATOR_ROOM_THUMBNAIL_CAMERA)) {
      let a = this.find("add_thumbnail_region");
      a.visible = this._navigator.data.canEditRoomSettings;
      if (this._navigator.data.canEditRoomSettings) {
        this.addMouseClickListener(a, this.onAddRoomThumbnail);
      }
      let s = this._window.findChildByName("thumbnail_image");
      if (s != null && this._navigator.data.enteredGuestRoom != null) {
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
        s.assetUri = o;
      }
    } else this.find("thumbnail_container").visible = false;
  }
  setupLabelAndValue(e, t, r) {
    let a = this.find(e);
    let s = a?.findChildByName(t);
    if (!(a == null || s == null)) {
      s.width = s.textWidth;
      NavigatorUtil.moveChildrenToRow(a, [t, r], s.x, s.y, 3);
    }
  }
  addMouseClickListener(e, t) {
    e?.addEventListener(WindowMouseEvent.CLICK, t);
  }
  find(e) {
    let t = this._window?.findChildByName(e) ?? null;
    if (t == null) throw new Error(`Window element with name: ${e} cannot be found!`);
    return t;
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
    let t = this._navigator?.data.enteredGuestRoom ?? null;
    if (t != null) {
      this._navigator?.trackGoogle("roomInfo", "editRoomSettings");
      (this.habboNavigator?.roomSettingsCtrl ?? null)?.startRoomSettingsEdit(t.flatId);
      this.close();
    }
  }, "onRoomSettingsClick");
  onRoomFilterButtonClick = __name((e) => {
    let t = this._navigator?.data.enteredGuestRoom ?? null;
    if (t != null) {
      this._navigator?.trackGoogle("roomInfo", "editRoomFilter");
      (this.habboNavigator?.roomFilterCtrl ?? null)?.startRoomFilterEdit(t.flatId);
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
    let t = this._navigator?.data.enteredGuestRoom ?? null;
    if (t != null) {
      this._navigator?.trackGoogle("roomInfo", "makeHome");
      this._navigator?.send(new UpdateHomeRoomMessageComposer(t.flatId));
    }
  }, "onMakeHomeClick");
  onCloseButtonClick = __name((e) => {
    this.hideInfo();
  }, "onCloseButtonClick");
  onRemoveRights = __name((e) => {
    let t = this._navigator?.enteredGuestRoomData ?? null;
    if (t != null) {
      this._navigator?.removeRoomRights(t.flatId);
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
    let t = this._navigator?.data.enteredGuestRoom ?? null;
    if (t != null) {
      this._navigator?.trackGoogle("roomInfo", "reportRoom");
      this.habboNavigator?.habboHelp?.reportRoom(t.flatId, t.roomName, t.description);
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
    let t = this.habboNavigator;
    let r = this._navigator?.data.enteredGuestRoom ?? null;
    if (t == null || r == null) return;
    t.windowManager.context?.createLinkEvent("roomThumbnailCamera/open");
    this.close();
    let a = `${t.getProperty("navigator.thumbnail.url_base")}${r.flatId}.png`;
    t.windowManager.resourceManager?.removeAsset(a);
    t.trackGoogle("roomInfo", "addThumbnail");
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
    let r = this._navigator?.getProperty("user.hash") ?? "";
    this._navigator?.registerParameter("navigator.embed.src", "roomType", e);
    this._navigator?.registerParameter("navigator.embed.src", "embedCode", r);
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
