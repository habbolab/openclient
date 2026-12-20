var InfoStandUserView = class InfoStandUserView {
  static {
    __name(this, "InfoStandUserView");
  }
  static LINK_COLOR_ACTIONS_DEFAULT = 16777215;
  static LINK_COLOR_ACTIONS_HOVER = 9552639;
  _widget;
  _window = null;
  _infostandElementList = null;
  _relationshipStatusContainer = null;
  ITEM_SPACER = 5;
  MOTTO_TEXT_OFFSET = 3;
  MOTTO_EDITED_COLOR = 11184810;
  MOTTO_UNCHANGED_COLOR = 16777215;
  MOTTO_CHANGE_MIN_INTERVAL_MS = 2e3;
  MAX_MOTTO_HEIGHT = 50;
  MIN_MOTTO_HEIGHT = 23;
  _border = null;
  _tagRenderer = null;
  _badgeDetails = null;
  _wornCollectibles = null;
  _lastMottoChangeTime = 0;
  _profileLink = null;
  constructor(widget, windowName) {
    this._widget = widget;
    this.createWindow(windowName);
    if (this._border != null) {
      this._wornCollectibles = new InfoStandWornCollectiblesView(widget, this._border);
    }
    this._tagRenderer = new TagListRenderer(widget, this.onTagSelected);
  }
  dispose() {
    this.closeWornCollectibles();
    this._wornCollectibles = null;
    this._profileLink?.dispose();
    this._profileLink = null;
    this.clearBadgeGlowEffects();
    this._widget = null;
    this._window?.dispose();
    this._window = null;
    this._infostandElementList = null;
    this._relationshipStatusContainer = null;
    this._border = null;
    this._tagRenderer?.dispose();
    this._tagRenderer = null;
    this.disposeBadgeDetails();
  }
  get window() {
    return this._window;
  }
  set name(userName) {
    if (this._profileLink == null) {
      this._profileLink = this._infostandElementList?.getListItemByName("profile_link");
      if (this._profileLink == null) return;
      this._profileLink.procedure = this.onProfileLink;
      this._profileLink.visible = true;
    }
    let nameText = this._profileLink.findChildByName("name_text");
    if (nameText != null) {
      nameText.text = userName;
      nameText.visible = true;
    }
  }
  set realName(realName) {
    let realnameText = this._infostandElementList?.getListItemByName("realname_text");
    if (!(realnameText == null || this._widget == null)) {
      if (realName.length === 0) {
        realnameText.text = "";
      } else {
        this._widget.localizations?.registerParameter("infostand.text.realname", "realname", realName);
        realnameText.text = this._widget.localizations?.getLocalization("infostand.text.realname") ?? "";
      }
      realnameText.height = realnameText.textHeight + this.ITEM_SPACER;
      realnameText.visible = realName.length > 0;
    }
  }
  set achievementScore(score) {
    if (!this._widget?.isActivityDisplayEnabled) return;
    let scoreValue = this._infostandElementList?.getListItemByName("score_value");
    if (scoreValue != null) {
      scoreValue.text = String(score);
    }
  }
  set carryItem(carryItemId) {
    let handitemText = this._infostandElementList?.getListItemByName("handitem_txt");
    let handitemSpacer = this._infostandElementList?.getListItemByName("handitem_spacer");
    if (handitemText == null || handitemSpacer == null || this._widget == null) return;
    if (carryItemId > 0 && carryItemId < 999999) {
      let localization =
        this._widget.localizations?.getLocalization(`handitem${carryItemId}`, `handitem${carryItemId}`) ??
        `handitem${carryItemId}`;
      this._widget.localizations?.registerParameter("infostand.text.handitem", "item", localization);
      handitemText.text = this._widget.localizations?.getLocalization("infostand.text.handitem") ?? "";
    }
    handitemText.height = handitemText.textHeight + this.ITEM_SPACER;
    let visible = handitemText.visible;
    let hasCarryItem = carryItemId > 0 && carryItemId < 999999;
    handitemText.visible = hasCarryItem;
    handitemSpacer.visible = hasCarryItem;
    if (hasCarryItem !== visible) {
      this._infostandElementList?.arrangeListItems();
    }
    this.updateWindow();
  }
  set xp(xp) {
    let xpText = this._infostandElementList?.getListItemByName("xp_text");
    let xpSpacer = this._infostandElementList?.getListItemByName("xp_spacer");
    if (xpText == null || xpSpacer == null || this._widget == null) return;
    this._widget.localizations?.registerParameter("infostand.text.xp", "xp", xp.toString());
    xpText.text = this._widget.localizations?.getLocalization("infostand.text.xp") ?? "";
    xpText.height = xpText.textHeight + this.ITEM_SPACER;
    let visible = xpText.visible;
    let hasXp = xp > 0;
    xpText.visible = hasXp;
    xpSpacer.visible = hasXp;
    if (hasXp !== visible) {
      this._infostandElementList?.arrangeListItems();
    }
    this.updateWindow();
  }
  setFigure(figure) {
    let widget = this._border?.findChildByName("avatar_image")?.widget;
    if (widget != null) {
      widget.figure = figure;
    }
  }
  setMotto(motto, editable) {
    let mottoContainer = this._infostandElementList?.getListItemByName("motto_container");
    let changemottoImage = mottoContainer?.findChildByName("changemotto.image");
    let mottoField = mottoContainer?.findChildByName("motto_text");
    let mottoSpacer = this._infostandElementList?.getListItemByName("motto_spacer");
    if (mottoContainer == null || mottoField == null || mottoSpacer == null || this._widget == null) return;
    let mottoText = motto ?? "";
    if (editable) {
      if (changemottoImage != null) {
        changemottoImage.visible = true;
      }
      if (mottoText === "") {
        mottoField.text = this._widget.localizations?.getLocalization("infostand.motto.change") ?? "";
        mottoField.textColor = this.MOTTO_EDITED_COLOR;
      } else {
        mottoField.text = mottoText;
        mottoField.textColor = this.MOTTO_UNCHANGED_COLOR;
      }
      mottoField.enable();
    } else {
      if (changemottoImage != null) {
        changemottoImage.visible = false;
      }
      mottoField.text = mottoText;
      mottoField.textColor = this.MOTTO_UNCHANGED_COLOR;
      mottoField.disable();
    }
    if (!(this._widget.config?.getBoolean("infostand.motto.change.enabled") ?? false)) {
      mottoField.disable();
    }
    mottoField.height = Math.min(mottoField.textHeight + this.ITEM_SPACER, this.MAX_MOTTO_HEIGHT);
    mottoField.height = Math.max(mottoField.height, this.MIN_MOTTO_HEIGHT);
    mottoContainer.height = mottoField.height + this.MOTTO_TEXT_OFFSET;
    mottoField.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onMottoKeyboard);
    mottoField.removeEventListener(WindowMouseEvent.CLICK, this.onMottoClicked);
    if (editable) {
      mottoField.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onMottoKeyboard);
      mottoField.addEventListener(WindowMouseEvent.CLICK, this.onMottoClicked);
    }
    let hasCrikey = mottoField.text.toLowerCase().indexOf("crikey") >= 0;
    let stickerCroco = this._border?.findChildByName("sticker_croco");
    let avatarImage = this._border?.findChildByName("avatar_image");
    if (stickerCroco != null) {
      stickerCroco.visible = hasCrikey;
    }
    if (avatarImage != null) {
      avatarImage.visible = !hasCrikey;
    }
    this.updateWindow();
  }
  setBadge(slotIndex, badgeId, selectedBadgeData = null, playGlowEffect = false) {
    let widget = this._border?.findChildByName(`badge_${slotIndex}`)?.widget;
    if (widget != null) {
      let uncommonEnabled = this.isUncommonBadgeRarityEnabled();
      widget.badgeId = badgeId;
      widget.glowColor =
        selectedBadgeData != null && BadgeRarity.isStandaloneTier(selectedBadgeData.badgeRarityId, uncommonEnabled)
          ? BadgeRarity.getGlowColor(selectedBadgeData.badgeRarityId, uncommonEnabled)
          : -1;
      if (badgeId != null && badgeId !== "" && playGlowEffect && widget.glowColor >= 0) {
        widget.playGlow(widget.glowColor);
      }
    }
  }
  isUncommonBadgeRarityEnabled() {
    return this._widget?.config?.getBoolean("badge_rarity.uncommon") ?? false;
  }
  clearBadges() {
    this.clearBadgeGlowEffects();
    for (let i = 0; i < 5; i++) {
      let widget = this._border?.findChildByName(`badge_${i}`)?.widget;
      if (widget != null) {
        widget.badgeId = "";
      }
    }
  }
  clearGroupBadge() {
    let widget = this._border?.findChildByName("badge_group")?.widget;
    if (widget != null) {
      widget.badgeId = "";
    }
  }
  setGroupBadge(groupBadgeId) {
    let widget = this._border?.findChildByName("badge_group")?.widget;
    if (widget != null) {
      widget.badgeId = groupBadgeId;
    }
  }
  update(roomWidgetUserInfoUpdateEvent, playGlowEffect = true, preserveBadges = false) {
    if (!preserveBadges) {
      this.clearBadges();
      this.clearGroupBadge();
      this.setGroupBadge(roomWidgetUserInfoUpdateEvent.groupBadgeId);
    }
    this.updateInfo(roomWidgetUserInfoUpdateEvent, playGlowEffect, !preserveBadges);
  }
  setRelationshipStatuses(map) {
    if (!(this._border == null || this._widget == null))
      for (let relationshipStatus of RelationshipStatusEnum.displayableStatuses) {
        let statusName = RelationshipStatusEnum.statusAsString(relationshipStatus);
        let relationshipIcon = this._border.findChildByName(`relationship_${statusName}`);
        let value = map.getValue(relationshipStatus);
        if (relationshipIcon == null || value == null) {
          if (relationshipIcon != null) {
            relationshipIcon.visible = false;
          }
          continue;
        }
        relationshipIcon.visible = value.friendCount > 0;
        let randomUserName = this._border.findChildByName(`${statusName}_randomusername`);
        if (randomUserName != null) {
          randomUserName.caption = value.randomFriendName;
          randomUserName.id = value.randomFriendId;
        }
        let othersText = this._border.findChildByName(`${statusName}_others`);
        if (othersText != null) {
          othersText.visible = value.friendCount > 1;
        }
        this._widget.localizations?.registerParameter(
          `infostand.relstatus.${statusName}.others`,
          "amount",
          String(value.friendCount - 1),
        );
      }
  }
  updateWindow() {
    if (!(this._infostandElementList == null || this._border == null || this._window == null)) {
      this._infostandElementList.height = this._infostandElementList.scrollableRegion.height;
      this._border.height = this._infostandElementList.height + 20;
      this._window.width = this._border.width;
      this._window.height = this._window.scrollableRegion.height;
      this._widget?.refreshContainer();
    }
  }
  createWindow(windowName) {
    let userView = this._widget?.assets?.getAssetByName("user_view");
    this._window = this._widget?.windowManager?.buildFromXML(userView?.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    this._border = this._window.getListItemByName("info_border");
    if (this._border != null) {
      this._infostandElementList = this._border.findChildByName("infostand_element_list");
      this._relationshipStatusContainer = this._border.findChildByName("relationship_status_container");
      if (this._relationshipStatusContainer != null) {
        this._relationshipStatusContainer.visible =
          this._widget?.config?.getBoolean("relationship.status.enabled") ?? false;
      }
      for (let elementName of ["heart_randomusername", "smile_randomusername", "bobba_randomusername"]) {
        let relationshipUserName = this._border.findChildByName(elementName);
        if (relationshipUserName != null) {
          relationshipUserName.procedure = this.onRelationshipUserNameLinkClicked;
        }
      }
    }
    this._window.name = windowName;
    let homeIcon = this._border?.findChildByName("home_icon");
    if (homeIcon != null) {
      let content = this._widget?.assets?.getAssetByName("icon_home")?.content;
      if (content != null) {
        homeIcon.bitmap = new BitmapData(homeIcon.width, homeIcon.height, true, 0);
        homeIcon.bitmap.copyPixels(content, content.rect, new FlashPoint(0, 0));
      }
      this._border?.findChildByName("home_icon")?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    }
    this._widget?.mainContainer.addChild(this._window);
    this._border?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    for (let i = 0; i < 5; i++) {
      let badgeSlot = this._border?.findChildByName(`badge_${i}`);
      badgeSlot?.addEventListener(WindowMouseEvent.OVER, this.showBadgeInfo);
      badgeSlot?.addEventListener(WindowMouseEvent.OUT, this.hideBadgeInfo);
    }
    let badgeGroup = this._border?.findChildByName("badge_group");
    badgeGroup?.addEventListener(WindowMouseEvent.CLICK, this.selectGroupBadge);
    badgeGroup?.addEventListener(WindowMouseEvent.OVER, this.showGroupBadgeInfo);
    badgeGroup?.addEventListener(WindowMouseEvent.OUT, this.hideGroupBadgeInfo);
    let avatarImageProfileLink = this._border?.findChildByName("avatar_image_profile_link");
    if (avatarImageProfileLink != null) {
      avatarImageProfileLink.procedure = this.onProfileLink;
    }
    let badgesRankRegion = this._border?.findChildByName("badges_rank_region");
    if (badgesRankRegion != null) {
      badgesRankRegion.procedure = this.onBadgesRankClicked;
    }
    if (this._widget?.isActivityDisplayEnabled) {
      let scoreSpacer = this._border?.findChildByName("score_spacer");
      let scoreValue = this._border?.findChildByName("score_value");
      let scoreText = this._border?.findChildByName("score_text");
      if (scoreSpacer != null) {
        scoreSpacer.visible = true;
      }
      if (scoreValue != null) {
        scoreValue.visible = true;
      }
      if (scoreText != null) {
        scoreText.visible = true;
      }
    }
  }
  createBadgeDetails() {
    if (this._badgeDetails != null) return;
    let badgeDetails = this._widget?.assets?.getAssetByName("badge_details");
    if (
      badgeDetails != null &&
      ((this._badgeDetails = this._widget?.windowManager?.buildFromXML(badgeDetails.content)),
      this._badgeDetails == null)
    )
      throw new Error("Failed to construct window from XML!");
  }
  populateBadgeDetails(badgeName, badgeDescription, selectedBadgeData) {
    this.createBadgeDetails();
    let detailsList = this._badgeDetails?.findChildByName("details_list");
    let name = this._badgeDetails?.findChildByName("name");
    let description = this._badgeDetails?.findChildByName("description");
    let rarityTag = this._badgeDetails?.findChildByName("rarity_tag");
    let rarityBorder = this._badgeDetails?.findChildByName("rarity_border");
    let rarityLabel = this._badgeDetails?.findChildByName("rarity");
    let ownerCountLabel = this._badgeDetails?.findChildByName("owner_count");
    if (name != null) {
      name.text = badgeName;
    }
    if (description != null) {
      description.visible = badgeDescription !== "";
      description.text = badgeDescription;
    }
    let hasRarity = selectedBadgeData != null;
    if (rarityTag != null) {
      rarityTag.visible = hasRarity;
    }
    if (rarityBorder != null) {
      rarityBorder.text = "";
    }
    if (rarityLabel != null) {
      rarityLabel.text = "";
    }
    if (hasRarity && selectedBadgeData != null) {
      let uncommonEnabled = this.isUncommonBadgeRarityEnabled();
      if (rarityLabel != null) {
        rarityLabel.textColor = 16777215;
        rarityLabel.text =
          this._widget?.localizations?.getLocalizationWithParams(
            "badge.rarity.badge",
            "",
            "rarity",
            this._widget?.localizations?.getLocalization(
              BadgeRarity.getLabelLocalizationKey(selectedBadgeData.badgeRarityId, uncommonEnabled),
            ) ?? "",
          ) ?? "";
      }
      if (rarityBorder != null && rarityLabel != null) {
        rarityBorder.text = rarityLabel.text;
      }
      if (rarityTag != null) {
        rarityTag.color = BadgeRarity.getWhiteBackgroundTagColor(selectedBadgeData.badgeRarityId, uncommonEnabled);
      }
    }
    let showOwnerCount =
      selectedBadgeData != null && BadgeLeaderboardUtil.shouldShowOwnerCount(selectedBadgeData.ownerCount);
    if (ownerCountLabel != null) {
      ownerCountLabel.visible = showOwnerCount;
      ownerCountLabel.text = "";
      if (showOwnerCount && selectedBadgeData != null) {
        ownerCountLabel.text =
          this._widget?.localizations?.getLocalizationWithParams(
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
  updateInfo(roomWidgetUserInfoUpdateEvent, playGlowEffect = true, updateBadgeList = true) {
    this.name = roomWidgetUserInfoUpdateEvent.name;
    this.setMotto(
      roomWidgetUserInfoUpdateEvent.motto,
      roomWidgetUserInfoUpdateEvent.type === RoomWidgetUserInfoUpdateEvent.OWN_USER,
    );
    this.achievementScore = roomWidgetUserInfoUpdateEvent.achievementScore;
    this.badgesRank = roomWidgetUserInfoUpdateEvent.badgesRank;
    this.carryItem = roomWidgetUserInfoUpdateEvent.carryItem;
    this.xp = roomWidgetUserInfoUpdateEvent.xp;
    this.setFigure(roomWidgetUserInfoUpdateEvent.figure);
    this.updateWornCollectibles(roomWidgetUserInfoUpdateEvent.userRoomId);
    if (updateBadgeList) {
      this.updateBadges(
        roomWidgetUserInfoUpdateEvent.badges,
        roomWidgetUserInfoUpdateEvent.selectedBadges,
        playGlowEffect,
      );
    }
  }
  updateWornCollectibles(userRoomId) {
    let handlerContainer = this._widget?.handlerContainer;
    let collectibles = handlerContainer?.roomSession?.userDataManager.getUserDataByIndex(userRoomId)?.collectibles;
    let collectibleItems = [];
    let wornCollectibles =
      collectibles?.wornCollectibles.filter((collectible) => collectible.collectibleSerialNumber > 0) ?? [];
    if (wornCollectibles.length > 0) {
      let floorItemsDataByCategory =
        handlerContainer?.sessionDataManager?.getFloorItemsDataByCategory(FurniCategory.FIGURE_PURCHASABLE_SET) ?? [];
      for (let wornCollectible of wornCollectibles) {
        let setId = String(wornCollectible.collectibleSetId);
        let floorItem = floorItemsDataByCategory.find((candidate) =>
          candidate.customParams.split(",").some((param) => param.trim() === setId),
        );
        if (!(
          floorItem == null ||
          collectibleItems.some(
            (existingItem) =>
              existingItem.name === floorItem.localizedName &&
              existingItem.serial === wornCollectible.collectibleSerialNumber,
          )
        )) {
          collectibleItems.push({
            furniId: floorItem.id,
            name: floorItem.localizedName,
            serial: wornCollectible.collectibleSerialNumber,
            size: wornCollectible.collectibleSeriesSize,
          });
        }
      }
    }
    this._wornCollectibles?.update(collectibles?.wornFigure ?? "", collectibleItems);
  }
  closeWornCollectibles() {
    this._wornCollectibles?.close();
  }
  set badgesRank(badgesRank) {
    let badgesRankSpacer = this._infostandElementList?.getListItemByName("badges_rank_spacer");
    let badgesRankRegion = this._infostandElementList?.getListItemByName("badges_rank_region");
    let badgesRankText = badgesRankRegion?.getChildByName("badges_rank_text");
    if (badgesRankSpacer == null || badgesRankRegion == null || badgesRankText == null) return;
    let hasRank = badgesRank >= 0;
    let visible = badgesRankRegion.visible;
    badgesRankSpacer.visible = hasRank;
    badgesRankRegion.visible = hasRank;
    if (hasRank) {
      badgesRankText.text =
        this._widget?.localizations?.getLocalizationWithParams(
          "infostand.text.badges_rank",
          "",
          "rank",
          `#${badgesRank}`,
        ) ?? "";
    }
    if (hasRank !== visible) {
      this._infostandElementList?.arrangeListItems();
    }
    this.updateWindow();
  }
  onTagSelected = __name((event) => {
    let target = event.target;
    if (target != null) {
      this._widget?.messageListener?.processWidgetMessage(new RoomWidgetRoomTagSearchMessage(target.text));
    }
  }, "onTagSelected");
  onMottoKeyboard = __name((event) => {
    let mottoContainer = this._infostandElementList?.getListItemByName("motto_container");
    let mottoText = mottoContainer?.findChildByName("motto_text");
    if (!(mottoContainer == null || mottoText == null || this._widget == null)) {
      if (event.keyCode === Keyboard.ENTER) {
        let timer = getTimer();
        let localization = this._widget.localizations?.getLocalization("infostand.motto.change") ?? "";
        if (timer - this._lastMottoChangeTime > this.MOTTO_CHANGE_MIN_INTERVAL_MS && mottoText.text !== localization) {
          this._widget.messageListener?.processWidgetMessage(new RoomWidgetChangeMottoMessage(mottoText.text));
          this._lastMottoChangeTime = timer;
          mottoText.textColor = this.MOTTO_UNCHANGED_COLOR;
          mottoText.unfocus?.();
        }
      } else mottoText.textColor = this.MOTTO_EDITED_COLOR;
      mottoText.height = Math.min(mottoText.textHeight + this.ITEM_SPACER, this.MAX_MOTTO_HEIGHT);
      mottoText.height = Math.max(mottoText.height, this.MIN_MOTTO_HEIGHT);
      mottoContainer.height = mottoText.height + this.MOTTO_TEXT_OFFSET;
    }
  }, "onMottoKeyboard");
  onMottoClicked = __name((event) => {
    let mottoContainer = this._infostandElementList?.getListItemByName("motto_container");
    let mottoText = mottoContainer?.findChildByName("motto_text");
    if (!(mottoContainer == null || mottoText == null || this._widget == null)) {
      if (mottoText.text === (this._widget.localizations?.getLocalization("infostand.motto.change") ?? "")) {
        mottoText.text = "";
      }
      mottoText.textColor = this.MOTTO_EDITED_COLOR;
    }
  }, "onMottoClicked");
  onButtonClicked = __name((event) => {
    let target = event.target;
    let userId = this._widget?.userData?.userId ?? 0;
    if (!(target == null || target.name !== "home_icon" || userId <= 0)) {
      this._widget?.messageListener?.processWidgetMessage(
        new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.OPEN_HOME_PAGE, userId),
      );
      this._widget?.handlerContainer?.habboTracking?.trackEventLog?.(
        "InfoStand",
        "click",
        RoomWidgetUserActionMessage.OPEN_HOME_PAGE,
      );
      this.updateWindow();
    }
  }, "onButtonClicked");
  onProfileLink = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      let userId = this._widget?.userData?.userId ?? 0;
      this._widget?.messageListener?.processWidgetMessage(
        new RoomWidgetOpenProfileMessage(RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE, userId, "infoStand_userView"),
      );
    }
    if (target.name === "profile_link" && this._profileLink != null) {
      let nameText = this._profileLink.findChildByName("name_text");
      if (nameText == null) return;
      if (event.type === WindowMouseEvent.OVER) {
        nameText.textColor = InfoStandUserView.LINK_COLOR_ACTIONS_HOVER;
      } else {
        if (event.type === WindowMouseEvent.OUT) {
          nameText.textColor = InfoStandUserView.LINK_COLOR_ACTIONS_DEFAULT;
        }
      }
    }
  }, "onProfileLink");
  onRelationshipUserNameLinkClicked = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._widget?.handlerContainer?.connection?.send(new GetExtendedProfileMessageComposer(target.id));
    }
  }, "onRelationshipUserNameLinkClicked");
  onClose = __name((event) => {
    this._widget?.close();
  }, "onClose");
  selectGroupBadge = __name((event) => {
    if (this._widget?.userData == null || this._widget.userData.groupId < 0) return;
    let isOwnUser = this._widget.userData.type === RoomWidgetUserInfoUpdateEvent.OWN_USER;
    this._widget.messageListener?.processWidgetMessage(
      new RoomWidgetGetBadgeDetailsMessage(isOwnUser, this._widget.userData.groupId),
    );
  }, "selectGroupBadge");
  showGroupBadgeInfo = __name((event) => {
    if (this._widget?.userData == null || this._widget.userData.groupId < 0 || event.window == null) return;
    this.populateBadgeDetails(this._widget.userData.groupName, "", null);
    let flashRectangle = new FlashRectangle();
    event.window.getGlobalRectangle(flashRectangle);
    if (this._badgeDetails != null) {
      this._badgeDetails.x = flashRectangle.left - this._badgeDetails.width;
      this._badgeDetails.y = flashRectangle.top + (flashRectangle.height - this._badgeDetails.height) / 2;
    }
  }, "showGroupBadgeInfo");
  hideGroupBadgeInfo = __name((event) => {
    this.disposeBadgeDetails();
  }, "hideGroupBadgeInfo");
  showBadgeInfo = __name((event) => {
    if (event.window == null || this._widget?.userData == null) return;
    let slotIndex = Number(event.window.name.replace("badge_", ""));
    if (slotIndex < 0) return;
    let badgeCode = this._widget.userData.badges[slotIndex];
    let selectedBadge = this._widget.userData.getSelectedBadge(slotIndex);
    let widget = event.window.widget;
    if (typeof badgeCode != "string") return;
    if (widget != null && widget.glowColor >= 0) {
      widget.playGlow(widget.glowColor);
    }
    this.populateBadgeDetails(
      this._widget.localizations?.getBadgeName(badgeCode) ?? "",
      this._widget.localizations?.getBadgeDesc(badgeCode) ?? "",
      selectedBadge,
    );
    if (this._badgeDetails?.desktop != null) {
      this._badgeDetails.desktop.addChild(this._badgeDetails);
    }
    let flashRectangle = new FlashRectangle();
    event.window.getGlobalRectangle(flashRectangle);
    if (this._badgeDetails != null) {
      this._badgeDetails.x = flashRectangle.left - this._badgeDetails.width;
      this._badgeDetails.y = flashRectangle.top + (flashRectangle.height - this._badgeDetails.height) / 2;
    }
  }, "showBadgeInfo");
  hideBadgeInfo = __name((event) => {
    this.disposeBadgeDetails();
  }, "hideBadgeInfo");
  onBadgesRankClicked = __name((event, target) => {
    if (event.type !== WindowMouseEvent.CLICK || this._widget?.userData == null || this._widget.userData.badgesRank < 0)
      return;
    let roomEngine = this._widget.handlerContainer?.roomEngine;
    roomEngine?.context.createLinkEvent(
      BadgeLeaderboardUtil.getLink(
        BadgeLeaderboardUtil.TOTAL_BADGES,
        BadgeLeaderboardUtil.DEFAULT_RARITY,
        this.getBadgeLeaderboardPageForCurrentUser(),
      ),
    );
  }, "onBadgesRankClicked");
  getBadgeLeaderboardPageForCurrentUser() {
    return BadgeLeaderboardUtil.DEFAULT_PAGE;
  }
  updateBadges(badgeCodes, selectedBadges, playGlowEffect) {
    this.clearBadges();
    if (selectedBadges != null && selectedBadges.length > 0) {
      for (let selectedBadge of selectedBadges)
        if (!(
          !(selectedBadge instanceof SelectedBadgeData) ||
          selectedBadge.slotIndex < 0 ||
          selectedBadge.slotIndex > 4
        )) {
          this.setBadge(selectedBadge.slotIndex, selectedBadge.badgeCode, selectedBadge, playGlowEffect);
        }
      return;
    }
    if (badgeCodes != null)
      for (let index = 0; index < badgeCodes.length && index < 5; index++) {
        let badgeCode = badgeCodes[index];
        if (typeof badgeCode == "string") {
          this.setBadge(index, badgeCode);
        }
      }
  }
  clearBadgeGlowEffects() {
    for (let i = 0; i < 5; i++) this.getBadgeWidget(i)?.clearGlow();
  }
  getBadgeWidget(slotIndex) {
    return this._border?.findChildByName(`badge_${slotIndex}`)?.widget ?? null;
  }
};
