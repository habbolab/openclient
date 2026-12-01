var ExtendedProfileWindowCtrl = class ExtendedProfileWindowCtrl {
  static {
    __name(this, "ExtendedProfileWindowCtrl");
  }
  static GROUPS_TRACKING_CATEGORY = "HabboGroups";
  _manager;
  _window = null;
  _groupsList = null;
  _groupEntryTemplate = null;
  _selectedGroupId = 0;
  _groupDetailsCtrl;
  _noGroupsWindow = null;
  _data = null;
  _profileRefreshPending = false;
  _badgeUpdateExpected = false;
  _playGlowOnNextBadgeUpdate = true;
  _badgesBySlot = [];
  _badgeDetails = null;
  _relationshipStatusInfo = new HabboMap();
  _relationshipUpdateExpected = false;
  constructor(e) {
    this._manager = e;
    this._groupDetailsCtrl = new GroupDetailsCtrl(e, false);
  }
  dispose() {
    this._manager = null;
    this._groupsList = null;
    this._data = null;
    this.disposeBadgeDetails();
    this.clearBadgeGlowEffects();
    this._relationshipStatusInfo.dispose();
    this._window?.dispose();
    this._window = null;
    this._groupDetailsCtrl?.dispose();
    this._groupDetailsCtrl = null;
  }
  get disposed() {
    return this._manager == null;
  }
  get linkPattern() {
    return "profile/";
  }
  onProfileChanged(e) {
    if (this._data != null && this._data.userId === e && (this._window?.visible ?? false)) {
      this._manager?.send(new GetExtendedProfileMessageComposer(e));
      this._profileRefreshPending = true;
    }
  }
  onProfile(e) {
    let t = this._data != null && this._data.userId === e.userId && (this._window?.visible ?? false);
    this._data = e;
    let r = this.getSelectedGroup();
    if (r == null) {
      if (this._data.guilds.length > 0) {
        this._selectedGroupId = this._data.guilds[0].groupId;
        r = this._data.guilds[0];
      } else {
        this._selectedGroupId = 0;
      }
    }
    if (this._selectedGroupId > 0) {
      this._manager?.send(new GetHabboGroupDetailsMessageComposer(this._selectedGroupId, false));
    }
    this.refresh(t);
    if (this._window != null) {
      this._window.visible = true;
      if (!this._profileRefreshPending) {
        this._window.activate();
      }
    }
    this._profileRefreshPending = false;
  }
  onGroupDetails(e) {
    if (this._selectedGroupId !== e.groupId || this._window == null) return;
    let t = this._window.findChildByName("group_cont");
    if (t != null) {
      for (; t.numChildren > 0;) t.removeChildAt(0);
      this._groupDetailsCtrl?.onGroupDetails(t, e);
      t.invalidate?.();
    }
  }
  onRelationshipStatusInfo(e, t) {
    if (!(this._data == null || !this._relationshipUpdateExpected || t == null)) {
      this._relationshipStatusInfo.dispose();
      this._relationshipStatusInfo = t.clone();
      this.refreshRelationships();
      this.relationshipUpdateExpected = false;
    }
  }
  onUserBadges(e, t) {
    if (this._data == null || !this._badgeUpdateExpected || this._window == null || this._data.userId !== e) return;
    let r = t ?? [];
    let a = this._playGlowOnNextBadgeUpdate;
    this._playGlowOnNextBadgeUpdate = true;
    this.clearSelectedBadges();
    for (let s of r)
      if (!(s == null || s.slotIndex < 0 || s.slotIndex > 4)) {
        this._badgesBySlot[s.slotIndex] = s;
        this.setSelectedBadge(s.slotIndex, s, a);
      }
    this.badgeUpdateExpected = false;
  }
  linkReceived(e) {
    let t = e.split("/");
    if (t.length === 2 && t[1] === "unblock") {
      this._manager?.windowManager.confirm(
        "${extendedprofile.unblock_player.title}",
        "${extendedprofile.unblock_player.desc}",
        0,
        this.onConfirmUnblock,
      );
    }
  }
  close() {
    if (this._window != null) {
      this.disposeBadgeDetails();
      this.clearBadgeGlowEffects();
      this._window.visible = false;
    }
  }
  updateVisibleExtendedProfile(e) {
    if ((this._window?.visible ?? false) && this._data != null && this._data.userId !== e) {
      this._manager?.send(new GetExtendedProfileMessageComposer(e));
    }
  }
  get badgeUpdateExpected() {
    return this._badgeUpdateExpected;
  }
  set badgeUpdateExpected(e) {
    this._badgeUpdateExpected = e;
  }
  get relationshipUpdateExpected() {
    return this._relationshipUpdateExpected;
  }
  set relationshipUpdateExpected(e) {
    this._relationshipUpdateExpected = e;
  }
  prepareWindow() {
    if (this._window != null || this._manager == null) return;
    if (this._groupEntryTemplate == null) {
      this._groupEntryTemplate = this._manager.getXmlWindow("group_entry");
    }
    if (this._noGroupsWindow == null) {
      this._noGroupsWindow = this._manager.getXmlWindow("no_groups");
      let t = this._noGroupsWindow?.findChildByName("view_groups_button") ?? null;
      if (t != null) {
        t.procedure = this.onViewGroups;
      }
    }
    this._window = this._manager.getXmlWindow("new_extended_profile");
    if (this._window == null) return;
    this._window.findChildByTag("close").procedure = this.onClose;
    this._window.findChildByName("addasfriend_button").procedure = this.onAddAsFriend;
    this._window.findChildByName("rooms_button").procedure = this.onRooms;
    this._groupsList = this._window.findChildByName("groups_list");
    this._window.center();
    let e = this._window.findChildByName("change_own_name");
    if (e != null) {
      e.caption = this._manager.localization.getLocalization("help.tutorial.button.changename", "Change Name");
      e.procedure = (t) => {
        if (
          t instanceof WindowEvent &&
          t.type === WindowMouseEvent.CLICK &&
          this._data?.userId === this._manager?.avatarId
        ) {
          this._manager?.createLinkEvent("avatareditor/namechange");
        }
      };
    }
    this._window.findChildByName("change_looks").procedure = this.onChangeLooks;
    this._window.findChildByName("change_badges").procedure = this.onChangeBadges;
    this._window.findChildByName("badgeCountRegion").procedure = this.onBadgeCountClicked;
    this._window.findChildByName("user_activity_points").visible = this._manager.isActivityDisplayEnabled;
    this._window.findChildByName("block_button").procedure = this.onBlock;
    for (let t = 0; t < 5; t++) {
      let r = this._window.findChildByName(`badge_${t}`);
      r?.addEventListener(WindowMouseEvent.OVER, this.showBadgeInfo);
      r?.addEventListener(WindowMouseEvent.OUT, this.hideBadgeInfo);
    }
    for (let t of RelationshipStatusEnum.displayableStatuses)
      this._window.findChildByName(`${RelationshipStatusEnum.statusAsString(t)}_friend_name_link_region`).procedure =
        this.onRelationshipLink;
  }
  getSelectedGroup() {
    if (this._data == null) return null;
    for (let e of this._data.guilds) if (e.groupId === this._selectedGroupId) return e;
    return null;
  }
  refresh(e = false) {
    if (!(this._data == null || this._manager == null)) {
      this.prepareWindow();
      if (!e) {
        this.clearSelectedBadges();
      }
      this._playGlowOnNextBadgeUpdate = !e;
      this._relationshipUpdateExpected = true;
      this._badgeUpdateExpected = true;
      this._manager.send(new GetRelationshipStatusInfoMessageComposer(this._data.userId));
      this._manager.send(new GetSelectedBadgesMessageComposer(this._data.userId));
      this.refreshHeader();
      this.refreshGroupList();
    }
  }
  clearSelectedBadges() {
    if (this._window != null) {
      this._badgesBySlot = [];
      for (let e = 0; e < 5; e++) {
        let t = this.getBadgeWidget(e);
        if (t != null) {
          t.type = BadgeImageTypeEnum.NORMAL;
          t.badgeId = "";
        }
      }
    }
  }
  refreshGroupList() {
    if (
      this._data == null ||
      this._groupsList == null ||
      this._window == null ||
      this._manager == null ||
      this._groupEntryTemplate == null
    )
      return;
    let e = this._data.userId === this._manager.avatarId;
    this._groupsList.visible = this._data.guilds.length > 0;
    this._groupsList.destroyListItems();
    for (let t of this._data.guilds) {
      let r = this._groupEntryTemplate.clone();
      if (r == null) continue;
      r.id = t.groupId;
      r.findChildByName("bg_region").procedure = this.onSelectGroup;
      r.findChildByName("bg_region").id = t.groupId;
      r.findChildByName("clear_favourite").procedure = this.onClearFavourite;
      r.findChildByName("clear_favourite").visible = t.favourite && e;
      r.findChildByName("clear_favourite").id = t.groupId;
      r.findChildByName("make_favourite").procedure = this.onMakeFavourite;
      r.findChildByName("make_favourite").visible = !t.favourite && e;
      r.findChildByName("make_favourite").id = t.groupId;
      let a = r.findChildByName("group_pic_bitmap")?.widget;
      if (a != null) {
        a.type = BadgeImageTypeEnum.GROUP;
        a.badgeId = t.badgeCode;
        a.groupId = t.groupId;
      }
      this._groupsList.addListItem(r);
    }
    this.refreshGroupListSelection();
    this._manager.localization.registerParameter(
      "extendedprofile.groups.count",
      "count",
      String(this._data.guilds.length),
    );
    if (this._data.guilds.length < 1 && this._noGroupsWindow != null) {
      let t = this._window.findChildByName("group_cont");
      if (t != null) {
        for (; t.numChildren > 0;) t.removeChildAt(0);
        t.addChild(this._noGroupsWindow);
      }
      this._noGroupsWindow.findChildByName("no_groups_caption").caption = this._manager.localization.getLocalization(
        e ? "extendedprofile.nogroups.me" : "extendedprofile.nogroups.user",
      );
      this._noGroupsWindow.findChildByName("view_groups_button").visible = true;
    }
  }
  refreshGroupListSelection() {
    if (this._groupsList != null)
      for (let e = 0; e < this._groupsList.numListItems; e++) {
        let t = this._groupsList.getListItemAt(e);
        if (t != null) {
          t.findChildByName("bg_selected_bitmap").visible = this._selectedGroupId === t.id;
          t.findChildByName("bg_unselected_bitmap").visible = this._selectedGroupId !== t.id;
        }
      }
  }
  refreshHeader() {
    if (this._data == null || this._window == null || this._manager == null) return;
    let e = this._data.userId === this._manager.avatarId;
    let t = this._data._isHidden && !e;
    let r = this._data.isFriend || e;
    this._window.findChildByName("motto_txt").caption = this._data.motto;
    this._window.findChildByName("status_txt").visible = r;
    this._window.findChildByName("friend_request_sent_txt").visible = this._data.isFriendRequestSent;
    this._window.findChildByName("online_icon").visible =
      this._data.onlineStatus === ExtendedProfileData.ONLINE_STATUS_ONLINE;
    this._window.findChildByName("offline_icon").visible =
      this._data.onlineStatus === ExtendedProfileData.ONLINE_STATUS_OFFLINE;
    this._window.findChildByName("hidden_icon").visible =
      this._data.onlineStatus === ExtendedProfileData.ONLINE_STATUS_HIDDEN;
    this._window.findChildByName("status")?.invalidate?.();
    this._manager.localization.registerParameter("extendedprofile.username", "username", this._data.userName);
    this._manager.localization.registerParameter("extendedprofile.created", "created", this._data.creationDate);
    this._manager.localization.registerParameter(
      "extendedprofile.activitypoints",
      "activitypoints",
      String(this._data.achievementScore),
    );
    this._manager.localization.registerParameter(
      "extendedprofile.last.login",
      "lastlogin",
      this._data.lastAccessSinceInSeconds === -1
        ? "-"
        : FriendlyTime.getFriendlyTime(this._manager.localization, this._data.lastAccessSinceInSeconds, ".ago"),
    );
    this._manager.localization.registerParameter(
      "extendedprofile.friends.count",
      "count",
      this._data.friendCount === -1 ? "-" : String(this._data.friendCount),
    );
    this._window.findChildByName("bottom").visible = !t;
    this._window.findChildByName("full_profile_hidden").visible = t;
    this.refreshAvatarImage();
    this._window.findChildByName("addasfriend_button").visible =
      !this._data.isFriend &&
      !this._data.isFriendRequestSent &&
      !e &&
      (this._manager.friendlist?.canBeAskedForAFriend(this._data.userId) ?? false);
    this._window.findChildByName("ok_icon").visible = r;
    this._window.findChildByName("status_txt").visible = r;
    this._window.findChildByName("status_txt").caption = this._manager.localization.getLocalization(
      this._data.isFriend ? "extendedprofile.friend" : "extendedprofile.me",
    );
    this._window.findChildByName("change_own_attributes").visible = e;
    this._window.findChildByName("levelValue").caption = String(this._data._accountLevel);
    this._window.findChildByName("badgeCount").caption = String(this._data._totalBadges);
    let a = this._window.findChildByName("badgeRank");
    if (a != null) {
      a.visible = this._data.totalBadgesRank >= 0;
      if (a.visible) {
        a.caption = `(#${this._data.totalBadgesRank})`;
      }
    }
    let s = this._window.findChildByName("starGemCount");
    if (s != null) {
      s.caption = String(this._data._starGemCount);
    }
    this._window.findChildByName("blocked_container").visible =
      this._manager.sessionDataManager?.isBlocked(this._data.userId) ?? false;
    this._window.findChildByName("block_button").visible = !e;
  }
  refreshRelationships() {
    if (!(!(this._manager?.getBoolean("relationship.status.enabled") ?? false) || this._window == null)) {
      this._window.findChildByName("rel_status_label_txt").visible = true;
      for (let e of RelationshipStatusEnum.displayableStatuses) this.setRelationshipDetails(e);
    }
  }
  setRelationshipDetails(e) {
    if (this._window == null || this._manager == null) return;
    let t = this._relationshipStatusInfo.getValue(e) ?? null;
    let r = RelationshipStatusEnum.statusAsString(e);
    let a = this._window.findChildByName(`${r}_txt`);
    let s = this._window.findChildByName(`${r}_friend_name_link_text`);
    let o = this._window.findChildByName(`${r}_head`);
    if (t != null && t.friendCount > 0) {
      if (s != null) {
        s.caption = t.randomFriendName;
      }
      if (o != null) {
        o.visible = true;
        o.widget.figure = t.randomFriendFigure;
      }
      if (t.friendCount > 1) {
        if (a != null) {
          a.visible = true;
          a.invalidate?.();
          a.caption = this._manager.localization.getLocalizationWithParams(
            `extendedprofile.relstatus.others.${r}`,
            "",
            "count",
            String(t.friendCount - 1),
          );
        }
      } else {
        if (a != null) {
          a.visible = false;
        }
      }
      return;
    }
    if (o != null) {
      o.visible = false;
    }
    if (s != null) {
      s.caption = "${extendedprofile.add.friends}";
    }
    if (a != null) {
      a.caption = "${extendedprofile.no.friends.in.this.category}";
      a.visible = true;
    }
  }
  refreshAvatarImage() {
    if (this._window == null || this._data == null) return;
    let e = this._window.findChildByName("avatar_image")?.widget;
    if (e != null) {
      e.figure = this._data.figure;
    }
  }
  isUncommonBadgeRarityEnabled() {
    return this._manager?.getBoolean("badge_rarity.uncommon") ?? false;
  }
  setSelectedBadge(e, t, r) {
    let a = this.getBadgeWidget(e);
    if (a != null) {
      a.type = BadgeImageTypeEnum.NORMAL;
      a.badgeId = t.badgeCode;
      a.glowColor = BadgeRarity.isStandaloneTier(t.badgeRarityId, this.isUncommonBadgeRarityEnabled())
        ? BadgeRarity.getGlowColor(t.badgeRarityId, this.isUncommonBadgeRarityEnabled())
        : -1;
      if (r && a.glowColor >= 0) {
        a.playGlow(a.glowColor);
      }
    }
  }
  createBadgeDetails() {
    if (
      this._badgeDetails == null &&
      ((this._badgeDetails = this._manager?.getXmlWindow("extended_profile_badge_details")), this._badgeDetails == null)
    )
      throw new Error("Failed to construct extended profile badge details window from XML!");
  }
  populateBadgeDetails(e, t, r) {
    this.createBadgeDetails();
    let a = this._badgeDetails?.findChildByName("details_list");
    let s = this._badgeDetails?.findChildByName("name");
    let o = this._badgeDetails?.findChildByName("description");
    let d = this._badgeDetails?.findChildByName("rarity_tag");
    let c = this._badgeDetails?.findChildByName("rarity_border");
    let f = this._badgeDetails?.findChildByName("rarity");
    let l = this._badgeDetails?.findChildByName("owner_count");
    if (s != null) {
      s.text = e;
    }
    if (o != null) {
      o.visible = t !== "";
      o.text = t;
    }
    let b = r != null;
    if (d != null) {
      d.visible = b;
    }
    if (c != null) {
      c.text = "";
    }
    if (f != null) {
      f.text = "";
    }
    if (b && r != null) {
      if (f != null) {
        f.textColor = 16777215;
        f.text =
          this._manager?.localization.getLocalizationWithParams(
            "badge.rarity.badge",
            "",
            "rarity",
            this._manager?.localization.getLocalization(
              BadgeRarity.getLabelLocalizationKey(r.badgeRarityId, this.isUncommonBadgeRarityEnabled()),
            ) ?? "",
          ) ?? "";
      }
      if (c != null && f != null) {
        c.text = f.text;
      }
      if (d != null) {
        d.color = BadgeRarity.getWhiteBackgroundTagColor(r.badgeRarityId, this.isUncommonBadgeRarityEnabled());
      }
    }
    let _ = r != null && BadgeLeaderboardUtil.shouldShowOwnerCount(r.ownerCount);
    if (l != null) {
      l.visible = _;
      l.text = "";
      if (_ && r != null) {
        l.text =
          this._manager?.localization.getLocalizationWithParams(
            "badge.owner_count",
            "",
            "count",
            BadgeLeaderboardUtil.formatOwnerCount(r.ownerCount),
          ) ?? "";
      }
    }
    if (a != null && this._badgeDetails != null) {
      a.arrangeListItems();
      this._badgeDetails.height = a.y + a.height + 6;
    }
  }
  disposeBadgeDetails() {
    this._badgeDetails?.dispose();
    this._badgeDetails = null;
  }
  clearBadgeGlowEffects() {
    for (let e = 0; e < 5; e++) this.getBadgeWidget(e)?.clearGlow();
  }
  getBadgeWidget(e) {
    return this._window == null ? null : (this._window.findChildByName(`badge_${e}`)?.widget ?? null);
  }
  onAddAsFriend = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._data == null)) {
      if (this._manager?.friendlist?.askForAFriend(this._data.userId, this._data.userName) ?? false) {
        this._data.isFriendRequestSent = true;
        this.refreshHeader();
      }
    }
  }, "onAddAsFriend");
  onRooms = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._data == null)) {
      this._manager?.newNavigator?.performSearch("hotel_view", `owner:${this._data.userName}`);
    }
  }, "onRooms");
  onBlock = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._manager?.windowManager.confirm(
        "${extendedprofile.block_player.title}",
        "${extendedprofile.block_player.desc}",
        0,
        this.onConfirmBlock,
      );
    }
  }, "onBlock");
  onConfirmBlock = __name((e, t) => {
    if (!(e == null || e.disposed || this._data == null || this._window == null)) {
      e.dispose();
      if (t.type === WindowEvent.WINDOW_EVENT_OK) {
        this._manager?.sessionDataManager?.blockUser(this._data.userId);
        this._window.findChildByName("blocked_container").visible = true;
      }
    }
  }, "onConfirmBlock");
  onConfirmUnblock = __name((e, t) => {
    if (!(e == null || e.disposed || this._data == null || this._window == null)) {
      e.dispose();
      if (t.type === WindowEvent.WINDOW_EVENT_OK) {
        this._manager?.sessionDataManager?.unblockUser(this._data.userId);
        this._window.findChildByName("blocked_container").visible = false;
      }
    }
  }, "onConfirmUnblock");
  onRelationshipLink = __name((e, t) => {
    if (e.type !== WindowMouseEvent.CLICK || t.name == null) return;
    let r = t.name.indexOf("_");
    if (r < 0) return;
    let a = t.name.substring(0, r);
    let s = this._relationshipStatusInfo.getValue(RelationshipStatusEnum.stringAsStatus(a)) ?? null;
    if (s?.randomFriendId != null && s.randomFriendId > 0) {
      this._manager?.showExtendedProfile(s.randomFriendId);
      return;
    }
    this._manager?.windowManager.alert(
      "${extendedprofile.add.friends.alert.title}",
      "${extendedprofile.add.friends.alert.body}",
      0,
      this.addFriendsAlertCallback,
    );
  }, "onRelationshipLink");
  onViewGroups = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._manager?.navigator?.performGuildBaseSearch();
    }
  }, "onViewGroups");
  onSelectGroup = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._selectedGroupId = t.id;
      this._manager?.send(new GetHabboGroupDetailsMessageComposer(this._selectedGroupId, false));
      this._manager?.send(
        new EventLogMessageComposer(ExtendedProfileWindowCtrl.GROUPS_TRACKING_CATEGORY, String(t.id), "select"),
      );
      this.refreshGroupListSelection();
    }
  }, "onSelectGroup");
  onMakeFavourite = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._manager?.send(new SelectFavouriteHabboGroupMessageComposer(t.id));
      this._manager?.send(
        new EventLogMessageComposer(
          ExtendedProfileWindowCtrl.GROUPS_TRACKING_CATEGORY,
          String(t.parent?.id ?? t.id),
          "make favourite",
        ),
      );
      this._selectedGroupId = t.id;
    }
  }, "onMakeFavourite");
  onClearFavourite = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._manager?.send(new DeselectFavouriteHabboGroupMessageComposer(t.id));
      this._manager?.send(
        new EventLogMessageComposer(
          ExtendedProfileWindowCtrl.GROUPS_TRACKING_CATEGORY,
          String(t.parent?.id ?? t.id),
          "clear favourite",
        ),
      );
      this._selectedGroupId = t.id;
    }
  }, "onClearFavourite");
  onClose = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.close();
    }
  }, "onClose");
  onChangeLooks = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._manager?.createLinkEvent("avatareditor/open");
    }
  }, "onChangeLooks");
  onChangeBadges = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._manager?.createLinkEvent("inventory/open/badges");
    }
  }, "onChangeBadges");
  onBadgeCountClicked = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._manager?.createLinkEvent(
        BadgeLeaderboardUtil.getLink(
          BadgeLeaderboardUtil.TOTAL_BADGES,
          BadgeLeaderboardUtil.DEFAULT_RARITY,
          this.getBadgeLeaderboardPageForCurrentProfile(),
        ),
      );
    }
  }, "onBadgeCountClicked");
  getBadgeLeaderboardPageForCurrentProfile() {
    return BadgeLeaderboardUtil.DEFAULT_PAGE;
  }
  showBadgeInfo = __name((e) => {
    if (e.window == null) return;
    let t = Math.trunc(Number(e.window.name.replace("badge_", "")));
    if (t < 0 || t > 4) return;
    let r = this._badgesBySlot[t] ?? null;
    if (r == null) return;
    let a = e.window.widget;
    if (a != null && a.glowColor >= 0) {
      a.playGlow(a.glowColor);
    }
    this.populateBadgeDetails(
      this._manager?.localization.getBadgeName(r.badgeCode) ?? "",
      this._manager?.localization.getBadgeDesc(r.badgeCode) ?? "",
      r,
    );
    if (this._badgeDetails?.desktop != null) {
      this._badgeDetails.desktop.addChild(this._badgeDetails);
    }
    this._badgeDetails?.activate();
    let s = new FlashRectangle();
    e.window.getGlobalRectangle(s);
    if (this._badgeDetails != null) {
      this._badgeDetails.x = s.left + s.width;
      this._badgeDetails.y = s.top + (s.height - this._badgeDetails.height) / 2;
    }
  }, "showBadgeInfo");
  hideBadgeInfo = __name((e) => {
    this.disposeBadgeDetails();
  }, "hideBadgeInfo");
  addFriendsAlertCallback = __name((e, t) => {
    if (t.type === WindowEvent.WINDOW_EVENT_OK) {
      this._manager?.createLinkEvent("friendbar/findfriends");
      this.close();
    }
    e.dispose();
  }, "addFriendsAlertCallback");
};
