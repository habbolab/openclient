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
  constructor(manager) {
    this._manager = manager;
    this._groupDetailsCtrl = new GroupDetailsCtrl(manager, false);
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
  onProfileChanged(event) {
    if (this._data != null && this._data.userId === event && (this._window?.visible ?? false)) {
      this._manager?.send(new GetExtendedProfileMessageComposer(event));
      this._profileRefreshPending = true;
    }
  }
  onProfile(data) {
    let t = this._data != null && this._data.userId === data.userId && (this._window?.visible ?? false);
    this._data = data;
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
  onGroupDetails(groupDetailsData) {
    if (this._selectedGroupId !== groupDetailsData.groupId || this._window == null) return;
    let childByName = this._window.findChildByName("group_cont");
    if (childByName != null) {
      for (; childByName.numChildren > 0;) childByName.removeChildAt(0);
      this._groupDetailsCtrl?.onGroupDetails(childByName, groupDetailsData);
      childByName.invalidate?.();
    }
  }
  onRelationshipStatusInfo(e, map) {
    if (!(this._data == null || !this._relationshipUpdateExpected || map == null)) {
      this._relationshipStatusInfo.dispose();
      this._relationshipStatusInfo = map.clone();
      this.refreshRelationships();
      this.relationshipUpdateExpected = false;
    }
  }
  onUserBadges(e, t) {
    if (this._data == null || !this._badgeUpdateExpected || this._window == null || this._data.userId !== e) return;
    let r = t ?? [];
    let playGlowOnNextBadgeUpdate = this._playGlowOnNextBadgeUpdate;
    this._playGlowOnNextBadgeUpdate = true;
    this.clearSelectedBadges();
    for (let s of r)
      if (!(s == null || s.slotIndex < 0 || s.slotIndex > 4)) {
        this._badgesBySlot[s.slotIndex] = s;
        this.setSelectedBadge(s.slotIndex, s, playGlowOnNextBadgeUpdate);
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
  set badgeUpdateExpected(badgeUpdateExpected) {
    this._badgeUpdateExpected = badgeUpdateExpected;
  }
  get relationshipUpdateExpected() {
    return this._relationshipUpdateExpected;
  }
  set relationshipUpdateExpected(relationshipUpdateExpected) {
    this._relationshipUpdateExpected = relationshipUpdateExpected;
  }
  prepareWindow() {
    if (this._window != null || this._manager == null) return;
    if (this._groupEntryTemplate == null) {
      this._groupEntryTemplate = this._manager.getXmlWindow("group_entry");
    }
    if (this._noGroupsWindow == null) {
      this._noGroupsWindow = this._manager.getXmlWindow("no_groups");
      let childByName = this._noGroupsWindow?.findChildByName("view_groups_button") ?? null;
      if (childByName != null) {
        childByName.procedure = this.onViewGroups;
      }
    }
    this._window = this._manager.getXmlWindow("new_extended_profile");
    if (this._window == null) return;
    this._window.findChildByTag("close").procedure = this.onClose;
    this._window.findChildByName("addasfriend_button").procedure = this.onAddAsFriend;
    this._window.findChildByName("rooms_button").procedure = this.onRooms;
    this._groupsList = this._window.findChildByName("groups_list");
    this._window.center();
    let childByName = this._window.findChildByName("change_own_name");
    if (childByName != null) {
      childByName.caption = this._manager.localization.getLocalization(
        "help.tutorial.button.changename",
        "Change Name",
      );
      childByName.procedure = (t) => {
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
    for (let i = 0; i < 5; i++) {
      let childByName = this._window.findChildByName(`badge_${i}`);
      childByName?.addEventListener(WindowMouseEvent.OVER, this.showBadgeInfo);
      childByName?.addEventListener(WindowMouseEvent.OUT, this.hideBadgeInfo);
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
      for (let i = 0; i < 5; i++) {
        let badgeWidget = this.getBadgeWidget(i);
        if (badgeWidget != null) {
          badgeWidget.type = BadgeImageTypeEnum.NORMAL;
          badgeWidget.badgeId = "";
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
      let widget = r.findChildByName("group_pic_bitmap")?.widget;
      if (widget != null) {
        widget.type = BadgeImageTypeEnum.GROUP;
        widget.badgeId = t.badgeCode;
        widget.groupId = t.groupId;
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
      let childByName = this._window.findChildByName("group_cont");
      if (childByName != null) {
        for (; childByName.numChildren > 0;) childByName.removeChildAt(0);
        childByName.addChild(this._noGroupsWindow);
      }
      this._noGroupsWindow.findChildByName("no_groups_caption").caption = this._manager.localization.getLocalization(
        e ? "extendedprofile.nogroups.me" : "extendedprofile.nogroups.user",
      );
      this._noGroupsWindow.findChildByName("view_groups_button").visible = true;
    }
  }
  refreshGroupListSelection() {
    if (this._groupsList != null)
      for (let i = 0; i < this._groupsList.numListItems; i++) {
        let t = this._groupsList.getListItemAt(i);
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
    let isFriend = this._data.isFriend || e;
    this._window.findChildByName("motto_txt").caption = this._data.motto;
    this._window.findChildByName("status_txt").visible = isFriend;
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
    this._window.findChildByName("ok_icon").visible = isFriend;
    this._window.findChildByName("status_txt").visible = isFriend;
    this._window.findChildByName("status_txt").caption = this._manager.localization.getLocalization(
      this._data.isFriend ? "extendedprofile.friend" : "extendedprofile.me",
    );
    this._window.findChildByName("change_own_attributes").visible = e;
    this._window.findChildByName("levelValue").caption = String(this._data._accountLevel);
    this._window.findChildByName("badgeCount").caption = String(this._data._totalBadges);
    let childByName = this._window.findChildByName("badgeRank");
    if (childByName != null) {
      childByName.visible = this._data.totalBadgesRank >= 0;
      if (childByName.visible) {
        childByName.caption = `(#${this._data.totalBadgesRank})`;
      }
    }
    let childByName2 = this._window.findChildByName("starGemCount");
    if (childByName2 != null) {
      childByName2.caption = String(this._data._starGemCount);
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
    let value = this._relationshipStatusInfo.getValue(e) ?? null;
    let r = RelationshipStatusEnum.statusAsString(e);
    let childByName = this._window.findChildByName(`${r}_txt`);
    let childByName2 = this._window.findChildByName(`${r}_friend_name_link_text`);
    let childByName3 = this._window.findChildByName(`${r}_head`);
    if (value != null && value.friendCount > 0) {
      if (childByName2 != null) {
        childByName2.caption = value.randomFriendName;
      }
      if (childByName3 != null) {
        childByName3.visible = true;
        childByName3.widget.figure = value.randomFriendFigure;
      }
      if (value.friendCount > 1) {
        if (childByName != null) {
          childByName.visible = true;
          childByName.invalidate?.();
          childByName.caption = this._manager.localization.getLocalizationWithParams(
            `extendedprofile.relstatus.others.${r}`,
            "",
            "count",
            String(value.friendCount - 1),
          );
        }
      } else {
        if (childByName != null) {
          childByName.visible = false;
        }
      }
      return;
    }
    if (childByName3 != null) {
      childByName3.visible = false;
    }
    if (childByName2 != null) {
      childByName2.caption = "${extendedprofile.add.friends}";
    }
    if (childByName != null) {
      childByName.caption = "${extendedprofile.no.friends.in.this.category}";
      childByName.visible = true;
    }
  }
  refreshAvatarImage() {
    if (this._window == null || this._data == null) return;
    let widget = this._window.findChildByName("avatar_image")?.widget;
    if (widget != null) {
      widget.figure = this._data.figure;
    }
  }
  isUncommonBadgeRarityEnabled() {
    return this._manager?.getBoolean("badge_rarity.uncommon") ?? false;
  }
  setSelectedBadge(e, selectedBadgeData, r) {
    let badgeWidget = this.getBadgeWidget(e);
    if (badgeWidget != null) {
      badgeWidget.type = BadgeImageTypeEnum.NORMAL;
      badgeWidget.badgeId = selectedBadgeData.badgeCode;
      badgeWidget.glowColor = BadgeRarity.isStandaloneTier(
        selectedBadgeData.badgeRarityId,
        this.isUncommonBadgeRarityEnabled(),
      )
        ? BadgeRarity.getGlowColor(selectedBadgeData.badgeRarityId, this.isUncommonBadgeRarityEnabled())
        : -1;
      if (r && badgeWidget.glowColor >= 0) {
        badgeWidget.playGlow(badgeWidget.glowColor);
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
  populateBadgeDetails(e, t, selectedBadgeData) {
    this.createBadgeDetails();
    let childByName = this._badgeDetails?.findChildByName("details_list");
    let childByName2 = this._badgeDetails?.findChildByName("name");
    let childByName3 = this._badgeDetails?.findChildByName("description");
    let d = this._badgeDetails?.findChildByName("rarity_tag");
    let c = this._badgeDetails?.findChildByName("rarity_border");
    let f = this._badgeDetails?.findChildByName("rarity");
    let l = this._badgeDetails?.findChildByName("owner_count");
    if (childByName2 != null) {
      childByName2.text = e;
    }
    if (childByName3 != null) {
      childByName3.visible = t !== "";
      childByName3.text = t;
    }
    let b = selectedBadgeData != null;
    if (d != null) {
      d.visible = b;
    }
    if (c != null) {
      c.text = "";
    }
    if (f != null) {
      f.text = "";
    }
    if (b && selectedBadgeData != null) {
      if (f != null) {
        f.textColor = 16777215;
        f.text =
          this._manager?.localization.getLocalizationWithParams(
            "badge.rarity.badge",
            "",
            "rarity",
            this._manager?.localization.getLocalization(
              BadgeRarity.getLabelLocalizationKey(selectedBadgeData.badgeRarityId, this.isUncommonBadgeRarityEnabled()),
            ) ?? "",
          ) ?? "";
      }
      if (c != null && f != null) {
        c.text = f.text;
      }
      if (d != null) {
        d.color = BadgeRarity.getWhiteBackgroundTagColor(
          selectedBadgeData.badgeRarityId,
          this.isUncommonBadgeRarityEnabled(),
        );
      }
    }
    let _ = selectedBadgeData != null && BadgeLeaderboardUtil.shouldShowOwnerCount(selectedBadgeData.ownerCount);
    if (l != null) {
      l.visible = _;
      l.text = "";
      if (_ && selectedBadgeData != null) {
        l.text =
          this._manager?.localization.getLocalizationWithParams(
            "badge.owner_count",
            "",
            "count",
            BadgeLeaderboardUtil.formatOwnerCount(selectedBadgeData.ownerCount),
          ) ?? "";
      }
    }
    if (childByName != null && this._badgeDetails != null) {
      childByName.arrangeListItems();
      this._badgeDetails.height = childByName.y + childByName.height + 6;
    }
  }
  disposeBadgeDetails() {
    this._badgeDetails?.dispose();
    this._badgeDetails = null;
  }
  clearBadgeGlowEffects() {
    for (let i = 0; i < 5; i++) this.getBadgeWidget(i)?.clearGlow();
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
    let index = t.name.indexOf("_");
    if (index < 0) return;
    let a = t.name.substring(0, index);
    let value = this._relationshipStatusInfo.getValue(RelationshipStatusEnum.stringAsStatus(a)) ?? null;
    if (value?.randomFriendId != null && value.randomFriendId > 0) {
      this._manager?.showExtendedProfile(value.randomFriendId);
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
    let widget = e.window.widget;
    if (widget != null && widget.glowColor >= 0) {
      widget.playGlow(widget.glowColor);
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
    let flashRectangle = new FlashRectangle();
    e.window.getGlobalRectangle(flashRectangle);
    if (this._badgeDetails != null) {
      this._badgeDetails.x = flashRectangle.left + flashRectangle.width;
      this._badgeDetails.y = flashRectangle.top + (flashRectangle.height - this._badgeDetails.height) / 2;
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
