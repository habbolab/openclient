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
    let isSameProfile = this._data != null && this._data.userId === data.userId && (this._window?.visible ?? false);
    this._data = data;
    let selectedGroup = this.getSelectedGroup();
    if (selectedGroup == null) {
      if (this._data.guilds.length > 0) {
        this._selectedGroupId = this._data.guilds[0].groupId;
        selectedGroup = this._data.guilds[0];
      } else {
        this._selectedGroupId = 0;
      }
    }
    if (this._selectedGroupId > 0) {
      this._manager?.send(new GetHabboGroupDetailsMessageComposer(this._selectedGroupId, false));
    }
    this.refresh(isSameProfile);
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
    let groupContainer = this._window.findChildByName("group_cont");
    if (groupContainer != null) {
      for (; groupContainer.numChildren > 0;) groupContainer.removeChildAt(0);
      this._groupDetailsCtrl?.onGroupDetails(groupContainer, groupDetailsData);
      groupContainer.invalidate?.();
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
  onUserBadges(userId, receivedBadges) {
    if (this._data == null || !this._badgeUpdateExpected || this._window == null || this._data.userId !== userId)
      return;
    let badges = receivedBadges ?? [];
    let playGlowOnNextBadgeUpdate = this._playGlowOnNextBadgeUpdate;
    this._playGlowOnNextBadgeUpdate = true;
    this.clearSelectedBadges();
    for (let badge of badges)
      if (!(badge == null || badge.slotIndex < 0 || badge.slotIndex > 4)) {
        this._badgesBySlot[badge.slotIndex] = badge;
        this.setSelectedBadge(badge.slotIndex, badge, playGlowOnNextBadgeUpdate);
      }
    this.badgeUpdateExpected = false;
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (parts.length === 2 && parts[1] === "unblock") {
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
  updateVisibleExtendedProfile(userId) {
    if ((this._window?.visible ?? false) && this._data != null && this._data.userId !== userId) {
      this._manager?.send(new GetExtendedProfileMessageComposer(userId));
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
      let viewGroupsButton = this._noGroupsWindow?.findChildByName("view_groups_button") ?? null;
      if (viewGroupsButton != null) {
        viewGroupsButton.procedure = this.onViewGroups;
      }
    }
    this._window = this._manager.getXmlWindow("new_extended_profile");
    if (this._window == null) return;
    this._window.findChildByTag("close").procedure = this.onClose;
    this._window.findChildByName("addasfriend_button").procedure = this.onAddAsFriend;
    this._window.findChildByName("rooms_button").procedure = this.onRooms;
    this._groupsList = this._window.findChildByName("groups_list");
    this._window.center();
    let changeOwnName = this._window.findChildByName("change_own_name");
    if (changeOwnName != null) {
      changeOwnName.caption = this._manager.localization.getLocalization(
        "help.tutorial.button.changename",
        "Change Name",
      );
      changeOwnName.procedure = (windowEvent) => {
        if (
          windowEvent instanceof WindowEvent &&
          windowEvent.type === WindowMouseEvent.CLICK &&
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
    for (let status of RelationshipStatusEnum.displayableStatuses)
      this._window.findChildByName(
        `${RelationshipStatusEnum.statusAsString(status)}_friend_name_link_region`,
      ).procedure = this.onRelationshipLink;
  }
  getSelectedGroup() {
    if (this._data == null) return null;
    for (let group of this._data.guilds) if (group.groupId === this._selectedGroupId) return group;
    return null;
  }
  refresh(isSameProfile = false) {
    if (!(this._data == null || this._manager == null)) {
      this.prepareWindow();
      if (!isSameProfile) {
        this.clearSelectedBadges();
      }
      this._playGlowOnNextBadgeUpdate = !isSameProfile;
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
    let isOwnProfile = this._data.userId === this._manager.avatarId;
    this._groupsList.visible = this._data.guilds.length > 0;
    this._groupsList.destroyListItems();
    for (let group of this._data.guilds) {
      let groupEntry = this._groupEntryTemplate.clone();
      if (groupEntry == null) continue;
      groupEntry.id = group.groupId;
      groupEntry.findChildByName("bg_region").procedure = this.onSelectGroup;
      groupEntry.findChildByName("bg_region").id = group.groupId;
      groupEntry.findChildByName("clear_favourite").procedure = this.onClearFavourite;
      groupEntry.findChildByName("clear_favourite").visible = group.favourite && isOwnProfile;
      groupEntry.findChildByName("clear_favourite").id = group.groupId;
      groupEntry.findChildByName("make_favourite").procedure = this.onMakeFavourite;
      groupEntry.findChildByName("make_favourite").visible = !group.favourite && isOwnProfile;
      groupEntry.findChildByName("make_favourite").id = group.groupId;
      let widget = groupEntry.findChildByName("group_pic_bitmap")?.widget;
      if (widget != null) {
        widget.type = BadgeImageTypeEnum.GROUP;
        widget.badgeId = group.badgeCode;
        widget.groupId = group.groupId;
      }
      this._groupsList.addListItem(groupEntry);
    }
    this.refreshGroupListSelection();
    this._manager.localization.registerParameter(
      "extendedprofile.groups.count",
      "count",
      String(this._data.guilds.length),
    );
    if (this._data.guilds.length < 1 && this._noGroupsWindow != null) {
      let groupContainer = this._window.findChildByName("group_cont");
      if (groupContainer != null) {
        for (; groupContainer.numChildren > 0;) groupContainer.removeChildAt(0);
        groupContainer.addChild(this._noGroupsWindow);
      }
      this._noGroupsWindow.findChildByName("no_groups_caption").caption = this._manager.localization.getLocalization(
        isOwnProfile ? "extendedprofile.nogroups.me" : "extendedprofile.nogroups.user",
      );
      this._noGroupsWindow.findChildByName("view_groups_button").visible = true;
    }
  }
  refreshGroupListSelection() {
    if (this._groupsList != null)
      for (let i = 0; i < this._groupsList.numListItems; i++) {
        let listItem = this._groupsList.getListItemAt(i);
        if (listItem != null) {
          listItem.findChildByName("bg_selected_bitmap").visible = this._selectedGroupId === listItem.id;
          listItem.findChildByName("bg_unselected_bitmap").visible = this._selectedGroupId !== listItem.id;
        }
      }
  }
  refreshHeader() {
    if (this._data == null || this._window == null || this._manager == null) return;
    let isOwnProfile = this._data.userId === this._manager.avatarId;
    let isProfileHidden = this._data._isHidden && !isOwnProfile;
    let isFriend = this._data.isFriend || isOwnProfile;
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
    this._window.findChildByName("bottom").visible = !isProfileHidden;
    this._window.findChildByName("full_profile_hidden").visible = isProfileHidden;
    this.refreshAvatarImage();
    this._window.findChildByName("addasfriend_button").visible =
      !this._data.isFriend &&
      !this._data.isFriendRequestSent &&
      !isOwnProfile &&
      (this._manager.friendlist?.canBeAskedForAFriend(this._data.userId) ?? false);
    this._window.findChildByName("ok_icon").visible = isFriend;
    this._window.findChildByName("status_txt").visible = isFriend;
    this._window.findChildByName("status_txt").caption = this._manager.localization.getLocalization(
      this._data.isFriend ? "extendedprofile.friend" : "extendedprofile.me",
    );
    this._window.findChildByName("change_own_attributes").visible = isOwnProfile;
    this._window.findChildByName("levelValue").caption = String(this._data._accountLevel);
    this._window.findChildByName("badgeCount").caption = String(this._data._totalBadges);
    let badgeRank = this._window.findChildByName("badgeRank");
    if (badgeRank != null) {
      badgeRank.visible = this._data.totalBadgesRank >= 0;
      if (badgeRank.visible) {
        badgeRank.caption = `(#${this._data.totalBadgesRank})`;
      }
    }
    let starGemCount = this._window.findChildByName("starGemCount");
    if (starGemCount != null) {
      starGemCount.caption = String(this._data._starGemCount);
    }
    this._window.findChildByName("blocked_container").visible =
      this._manager.sessionDataManager?.isBlocked(this._data.userId) ?? false;
    this._window.findChildByName("block_button").visible = !isOwnProfile;
  }
  refreshRelationships() {
    if (!(!(this._manager?.getBoolean("relationship.status.enabled") ?? false) || this._window == null)) {
      this._window.findChildByName("rel_status_label_txt").visible = true;
      for (let status of RelationshipStatusEnum.displayableStatuses) this.setRelationshipDetails(status);
    }
  }
  setRelationshipDetails(status) {
    if (this._window == null || this._manager == null) return;
    let value = this._relationshipStatusInfo.getValue(status) ?? null;
    let statusName = RelationshipStatusEnum.statusAsString(status);
    let childByName = this._window.findChildByName(`${statusName}_txt`);
    let childByName2 = this._window.findChildByName(`${statusName}_friend_name_link_text`);
    let childByName3 = this._window.findChildByName(`${statusName}_head`);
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
            `extendedprofile.relstatus.others.${statusName}`,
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
  setSelectedBadge(slotIndex, selectedBadgeData, playGlow) {
    let badgeWidget = this.getBadgeWidget(slotIndex);
    if (badgeWidget != null) {
      badgeWidget.type = BadgeImageTypeEnum.NORMAL;
      badgeWidget.badgeId = selectedBadgeData.badgeCode;
      badgeWidget.glowColor = BadgeRarity.isStandaloneTier(
        selectedBadgeData.badgeRarityId,
        this.isUncommonBadgeRarityEnabled(),
      )
        ? BadgeRarity.getGlowColor(selectedBadgeData.badgeRarityId, this.isUncommonBadgeRarityEnabled())
        : -1;
      if (playGlow && badgeWidget.glowColor >= 0) {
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
  populateBadgeDetails(badgeName, badgeDescription, selectedBadgeData) {
    this.createBadgeDetails();
    let detailsList = this._badgeDetails?.findChildByName("details_list");
    let name = this._badgeDetails?.findChildByName("name");
    let description = this._badgeDetails?.findChildByName("description");
    let rarityTag = this._badgeDetails?.findChildByName("rarity_tag");
    let rarityBorder = this._badgeDetails?.findChildByName("rarity_border");
    let rarityText = this._badgeDetails?.findChildByName("rarity");
    let ownerCountText = this._badgeDetails?.findChildByName("owner_count");
    if (name != null) {
      name.text = badgeName;
    }
    if (description != null) {
      description.visible = badgeDescription !== "";
      description.text = badgeDescription;
    }
    let hasBadgeData = selectedBadgeData != null;
    if (rarityTag != null) {
      rarityTag.visible = hasBadgeData;
    }
    if (rarityBorder != null) {
      rarityBorder.text = "";
    }
    if (rarityText != null) {
      rarityText.text = "";
    }
    if (hasBadgeData && selectedBadgeData != null) {
      if (rarityText != null) {
        rarityText.textColor = 16777215;
        rarityText.text =
          this._manager?.localization.getLocalizationWithParams(
            "badge.rarity.badge",
            "",
            "rarity",
            this._manager?.localization.getLocalization(
              BadgeRarity.getLabelLocalizationKey(selectedBadgeData.badgeRarityId, this.isUncommonBadgeRarityEnabled()),
            ) ?? "",
          ) ?? "";
      }
      if (rarityBorder != null && rarityText != null) {
        rarityBorder.text = rarityText.text;
      }
      if (rarityTag != null) {
        rarityTag.color = BadgeRarity.getWhiteBackgroundTagColor(
          selectedBadgeData.badgeRarityId,
          this.isUncommonBadgeRarityEnabled(),
        );
      }
    }
    let showOwnerCount =
      selectedBadgeData != null && BadgeLeaderboardUtil.shouldShowOwnerCount(selectedBadgeData.ownerCount);
    if (ownerCountText != null) {
      ownerCountText.visible = showOwnerCount;
      ownerCountText.text = "";
      if (showOwnerCount && selectedBadgeData != null) {
        ownerCountText.text =
          this._manager?.localization.getLocalizationWithParams(
            "badge.owner_count",
            "",
            "count",
            BadgeLeaderboardUtil.formatOwnerCount(selectedBadgeData.ownerCount),
          ) ?? "";
      }
    }
    if (detailsList != null && this._badgeDetails != null) {
      detailsList.arrangeListItems();
      this._badgeDetails.height = detailsList.y + detailsList.height + 6;
    }
  }
  disposeBadgeDetails() {
    this._badgeDetails?.dispose();
    this._badgeDetails = null;
  }
  clearBadgeGlowEffects() {
    for (let i = 0; i < 5; i++) this.getBadgeWidget(i)?.clearGlow();
  }
  getBadgeWidget(slotIndex) {
    return this._window == null ? null : (this._window.findChildByName(`badge_${slotIndex}`)?.widget ?? null);
  }
  onAddAsFriend = __name((windowEvent, targetWindow) => {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._data == null)) {
      if (this._manager?.friendlist?.askForAFriend(this._data.userId, this._data.userName) ?? false) {
        this._data.isFriendRequestSent = true;
        this.refreshHeader();
      }
    }
  }, "onAddAsFriend");
  onRooms = __name((windowEvent, targetWindow) => {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._data == null)) {
      this._manager?.newNavigator?.performSearch("hotel_view", `owner:${this._data.userName}`);
    }
  }, "onRooms");
  onBlock = __name((windowEvent, targetWindow) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._manager?.windowManager.confirm(
        "${extendedprofile.block_player.title}",
        "${extendedprofile.block_player.desc}",
        0,
        this.onConfirmBlock,
      );
    }
  }, "onBlock");
  onConfirmBlock = __name((dialog, windowEvent) => {
    if (!(dialog == null || dialog.disposed || this._data == null || this._window == null)) {
      dialog.dispose();
      if (windowEvent.type === WindowEvent.WINDOW_EVENT_OK) {
        this._manager?.sessionDataManager?.blockUser(this._data.userId);
        this._window.findChildByName("blocked_container").visible = true;
      }
    }
  }, "onConfirmBlock");
  onConfirmUnblock = __name((dialog, windowEvent) => {
    if (!(dialog == null || dialog.disposed || this._data == null || this._window == null)) {
      dialog.dispose();
      if (windowEvent.type === WindowEvent.WINDOW_EVENT_OK) {
        this._manager?.sessionDataManager?.unblockUser(this._data.userId);
        this._window.findChildByName("blocked_container").visible = false;
      }
    }
  }, "onConfirmUnblock");
  onRelationshipLink = __name((windowEvent, targetWindow) => {
    if (windowEvent.type !== WindowMouseEvent.CLICK || targetWindow.name == null) return;
    let index = targetWindow.name.indexOf("_");
    if (index < 0) return;
    let statusName = targetWindow.name.substring(0, index);
    let value = this._relationshipStatusInfo.getValue(RelationshipStatusEnum.stringAsStatus(statusName)) ?? null;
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
  onViewGroups = __name((windowEvent, targetWindow) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._manager?.navigator?.performGuildBaseSearch();
    }
  }, "onViewGroups");
  onSelectGroup = __name((windowEvent, targetWindow) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._selectedGroupId = targetWindow.id;
      this._manager?.send(new GetHabboGroupDetailsMessageComposer(this._selectedGroupId, false));
      this._manager?.send(
        new EventLogMessageComposer(
          ExtendedProfileWindowCtrl.GROUPS_TRACKING_CATEGORY,
          String(targetWindow.id),
          "select",
        ),
      );
      this.refreshGroupListSelection();
    }
  }, "onSelectGroup");
  onMakeFavourite = __name((windowEvent, targetWindow) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._manager?.send(new SelectFavouriteHabboGroupMessageComposer(targetWindow.id));
      this._manager?.send(
        new EventLogMessageComposer(
          ExtendedProfileWindowCtrl.GROUPS_TRACKING_CATEGORY,
          String(targetWindow.parent?.id ?? targetWindow.id),
          "make favourite",
        ),
      );
      this._selectedGroupId = targetWindow.id;
    }
  }, "onMakeFavourite");
  onClearFavourite = __name((windowEvent, targetWindow) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._manager?.send(new DeselectFavouriteHabboGroupMessageComposer(targetWindow.id));
      this._manager?.send(
        new EventLogMessageComposer(
          ExtendedProfileWindowCtrl.GROUPS_TRACKING_CATEGORY,
          String(targetWindow.parent?.id ?? targetWindow.id),
          "clear favourite",
        ),
      );
      this._selectedGroupId = targetWindow.id;
    }
  }, "onClearFavourite");
  onClose = __name((windowEvent, targetWindow) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.close();
    }
  }, "onClose");
  onChangeLooks = __name((windowEvent, targetWindow) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._manager?.createLinkEvent("avatareditor/open");
    }
  }, "onChangeLooks");
  onChangeBadges = __name((windowEvent, targetWindow) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._manager?.createLinkEvent("inventory/open/badges");
    }
  }, "onChangeBadges");
  onBadgeCountClicked = __name((windowEvent, targetWindow) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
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
  showBadgeInfo = __name((windowEvent) => {
    if (windowEvent.window == null) return;
    let slotIndex = Math.trunc(Number(windowEvent.window.name.replace("badge_", "")));
    if (slotIndex < 0 || slotIndex > 4) return;
    let badge = this._badgesBySlot[slotIndex] ?? null;
    if (badge == null) return;
    let widget = windowEvent.window.widget;
    if (widget != null && widget.glowColor >= 0) {
      widget.playGlow(widget.glowColor);
    }
    this.populateBadgeDetails(
      this._manager?.localization.getBadgeName(badge.badgeCode) ?? "",
      this._manager?.localization.getBadgeDesc(badge.badgeCode) ?? "",
      badge,
    );
    if (this._badgeDetails?.desktop != null) {
      this._badgeDetails.desktop.addChild(this._badgeDetails);
    }
    this._badgeDetails?.activate();
    let flashRectangle = new FlashRectangle();
    windowEvent.window.getGlobalRectangle(flashRectangle);
    if (this._badgeDetails != null) {
      this._badgeDetails.x = flashRectangle.left + flashRectangle.width;
      this._badgeDetails.y = flashRectangle.top + (flashRectangle.height - this._badgeDetails.height) / 2;
    }
  }, "showBadgeInfo");
  hideBadgeInfo = __name((windowEvent) => {
    this.disposeBadgeDetails();
  }, "hideBadgeInfo");
  addFriendsAlertCallback = __name((dialog, windowEvent) => {
    if (windowEvent.type === WindowEvent.WINDOW_EVENT_OK) {
      this._manager?.createLinkEvent("friendbar/findfriends");
      this.close();
    }
    dialog.dispose();
  }, "addFriendsAlertCallback");
};
