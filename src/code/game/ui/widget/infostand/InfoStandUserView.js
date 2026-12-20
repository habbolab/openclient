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
  constructor(widget, t) {
    this._widget = widget;
    this.createWindow(t);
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
  set name(e) {
    if (this._profileLink == null) {
      this._profileLink = this._infostandElementList?.getListItemByName("profile_link");
      if (this._profileLink == null) return;
      this._profileLink.procedure = this.onProfileLink;
      this._profileLink.visible = true;
    }
    let childByName = this._profileLink.findChildByName("name_text");
    if (childByName != null) {
      childByName.text = e;
      childByName.visible = true;
    }
  }
  set realName(e) {
    let listItemByName = this._infostandElementList?.getListItemByName("realname_text");
    if (!(listItemByName == null || this._widget == null)) {
      if (e.length === 0) {
        listItemByName.text = "";
      } else {
        this._widget.localizations?.registerParameter("infostand.text.realname", "realname", e);
        listItemByName.text = this._widget.localizations?.getLocalization("infostand.text.realname") ?? "";
      }
      listItemByName.height = listItemByName.textHeight + this.ITEM_SPACER;
      listItemByName.visible = e.length > 0;
    }
  }
  set achievementScore(e) {
    if (!this._widget?.isActivityDisplayEnabled) return;
    let listItemByName = this._infostandElementList?.getListItemByName("score_value");
    if (listItemByName != null) {
      listItemByName.text = String(e);
    }
  }
  set carryItem(e) {
    let listItemByName = this._infostandElementList?.getListItemByName("handitem_txt");
    let listItemByName2 = this._infostandElementList?.getListItemByName("handitem_spacer");
    if (listItemByName == null || listItemByName2 == null || this._widget == null) return;
    if (e > 0 && e < 999999) {
      let localization = this._widget.localizations?.getLocalization(`handitem${e}`, `handitem${e}`) ?? `handitem${e}`;
      this._widget.localizations?.registerParameter("infostand.text.handitem", "item", localization);
      listItemByName.text = this._widget.localizations?.getLocalization("infostand.text.handitem") ?? "";
    }
    listItemByName.height = listItemByName.textHeight + this.ITEM_SPACER;
    let visible = listItemByName.visible;
    let s = e > 0 && e < 999999;
    listItemByName.visible = s;
    listItemByName2.visible = s;
    if (s !== visible) {
      this._infostandElementList?.arrangeListItems();
    }
    this.updateWindow();
  }
  set xp(e) {
    let listItemByName = this._infostandElementList?.getListItemByName("xp_text");
    let listItemByName2 = this._infostandElementList?.getListItemByName("xp_spacer");
    if (listItemByName == null || listItemByName2 == null || this._widget == null) return;
    this._widget.localizations?.registerParameter("infostand.text.xp", "xp", e.toString());
    listItemByName.text = this._widget.localizations?.getLocalization("infostand.text.xp") ?? "";
    listItemByName.height = listItemByName.textHeight + this.ITEM_SPACER;
    let visible = listItemByName.visible;
    let s = e > 0;
    listItemByName.visible = s;
    listItemByName2.visible = s;
    if (s !== visible) {
      this._infostandElementList?.arrangeListItems();
    }
    this.updateWindow();
  }
  setFigure(e) {
    let widget = this._border?.findChildByName("avatar_image")?.widget;
    if (widget != null) {
      widget.figure = e;
    }
  }
  setMotto(e, t) {
    let listItemByName = this._infostandElementList?.getListItemByName("motto_container");
    let childByName = listItemByName?.findChildByName("changemotto.image");
    let childByName2 = listItemByName?.findChildByName("motto_text");
    let listItemByName2 = this._infostandElementList?.getListItemByName("motto_spacer");
    if (listItemByName == null || childByName2 == null || listItemByName2 == null || this._widget == null) return;
    let d = e ?? "";
    if (t) {
      if (childByName != null) {
        childByName.visible = true;
      }
      if (d === "") {
        childByName2.text = this._widget.localizations?.getLocalization("infostand.motto.change") ?? "";
        childByName2.textColor = this.MOTTO_EDITED_COLOR;
      } else {
        childByName2.text = d;
        childByName2.textColor = this.MOTTO_UNCHANGED_COLOR;
      }
      childByName2.enable();
    } else {
      if (childByName != null) {
        childByName.visible = false;
      }
      childByName2.text = d;
      childByName2.textColor = this.MOTTO_UNCHANGED_COLOR;
      childByName2.disable();
    }
    if (!(this._widget.config?.getBoolean("infostand.motto.change.enabled") ?? false)) {
      childByName2.disable();
    }
    childByName2.height = Math.min(childByName2.textHeight + this.ITEM_SPACER, this.MAX_MOTTO_HEIGHT);
    childByName2.height = Math.max(childByName2.height, this.MIN_MOTTO_HEIGHT);
    listItemByName.height = childByName2.height + this.MOTTO_TEXT_OFFSET;
    childByName2.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onMottoKeyboard);
    childByName2.removeEventListener(WindowMouseEvent.CLICK, this.onMottoClicked);
    if (t) {
      childByName2.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onMottoKeyboard);
      childByName2.addEventListener(WindowMouseEvent.CLICK, this.onMottoClicked);
    }
    let c = childByName2.text.toLowerCase().indexOf("crikey") >= 0;
    let childByName3 = this._border?.findChildByName("sticker_croco");
    let l = this._border?.findChildByName("avatar_image");
    if (childByName3 != null) {
      childByName3.visible = c;
    }
    if (l != null) {
      l.visible = !c;
    }
    this.updateWindow();
  }
  setBadge(e, t, selectedBadgeData = null, a = false) {
    let widget = this._border?.findChildByName(`badge_${e}`)?.widget;
    if (widget != null) {
      let d = this.isUncommonBadgeRarityEnabled();
      widget.badgeId = t;
      widget.glowColor =
        selectedBadgeData != null && BadgeRarity.isStandaloneTier(selectedBadgeData.badgeRarityId, d)
          ? BadgeRarity.getGlowColor(selectedBadgeData.badgeRarityId, d)
          : -1;
      if (t != null && t !== "" && a && widget.glowColor >= 0) {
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
  setGroupBadge(e) {
    let widget = this._border?.findChildByName("badge_group")?.widget;
    if (widget != null) {
      widget.badgeId = e;
    }
  }
  update(roomWidgetUserInfoUpdateEvent, t = true, r = false) {
    if (!r) {
      this.clearBadges();
      this.clearGroupBadge();
      this.setGroupBadge(roomWidgetUserInfoUpdateEvent.groupBadgeId);
    }
    this.updateInfo(roomWidgetUserInfoUpdateEvent, t, !r);
  }
  setRelationshipStatuses(map) {
    if (!(this._border == null || this._widget == null))
      for (let t of RelationshipStatusEnum.displayableStatuses) {
        let r = RelationshipStatusEnum.statusAsString(t);
        let childByName = this._border.findChildByName(`relationship_${r}`);
        let value = map.getValue(t);
        if (childByName == null || value == null) {
          if (childByName != null) {
            childByName.visible = false;
          }
          continue;
        }
        childByName.visible = value.friendCount > 0;
        let childByName2 = this._border.findChildByName(`${r}_randomusername`);
        if (childByName2 != null) {
          childByName2.caption = value.randomFriendName;
          childByName2.id = value.randomFriendId;
        }
        let childByName3 = this._border.findChildByName(`${r}_others`);
        if (childByName3 != null) {
          childByName3.visible = value.friendCount > 1;
        }
        this._widget.localizations?.registerParameter(
          `infostand.relstatus.${r}.others`,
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
  createWindow(e) {
    let assetByName = this._widget?.assets?.getAssetByName("user_view");
    this._window = this._widget?.windowManager?.buildFromXML(assetByName?.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    this._border = this._window.getListItemByName("info_border");
    if (this._border != null) {
      this._infostandElementList = this._border.findChildByName("infostand_element_list");
      this._relationshipStatusContainer = this._border.findChildByName("relationship_status_container");
      if (this._relationshipStatusContainer != null) {
        this._relationshipStatusContainer.visible =
          this._widget?.config?.getBoolean("relationship.status.enabled") ?? false;
      }
      for (let c of ["heart_randomusername", "smile_randomusername", "bobba_randomusername"]) {
        let childByName = this._border.findChildByName(c);
        if (childByName != null) {
          childByName.procedure = this.onRelationshipUserNameLinkClicked;
        }
      }
    }
    this._window.name = e;
    let childByName = this._border?.findChildByName("home_icon");
    if (childByName != null) {
      let content = this._widget?.assets?.getAssetByName("icon_home")?.content;
      if (content != null) {
        childByName.bitmap = new BitmapData(childByName.width, childByName.height, true, 0);
        childByName.bitmap.copyPixels(content, content.rect, new FlashPoint(0, 0));
      }
      this._border?.findChildByName("home_icon")?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    }
    this._widget?.mainContainer.addChild(this._window);
    this._border?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    for (let i = 0; i < 5; i++) {
      let childByName = this._border?.findChildByName(`badge_${i}`);
      childByName?.addEventListener(WindowMouseEvent.OVER, this.showBadgeInfo);
      childByName?.addEventListener(WindowMouseEvent.OUT, this.hideBadgeInfo);
    }
    let childByName2 = this._border?.findChildByName("badge_group");
    childByName2?.addEventListener(WindowMouseEvent.CLICK, this.selectGroupBadge);
    childByName2?.addEventListener(WindowMouseEvent.OVER, this.showGroupBadgeInfo);
    childByName2?.addEventListener(WindowMouseEvent.OUT, this.hideGroupBadgeInfo);
    let childByName3 = this._border?.findChildByName("avatar_image_profile_link");
    if (childByName3 != null) {
      childByName3.procedure = this.onProfileLink;
    }
    let d = this._border?.findChildByName("badges_rank_region");
    if (d != null) {
      d.procedure = this.onBadgesRankClicked;
    }
    if (this._widget?.isActivityDisplayEnabled) {
      let childByName = this._border?.findChildByName("score_spacer");
      let childByName2 = this._border?.findChildByName("score_value");
      let childByName3 = this._border?.findChildByName("score_text");
      if (childByName != null) {
        childByName.visible = true;
      }
      if (childByName2 != null) {
        childByName2.visible = true;
      }
      if (childByName3 != null) {
        childByName3.visible = true;
      }
    }
  }
  createBadgeDetails() {
    if (this._badgeDetails != null) return;
    let assetByName = this._widget?.assets?.getAssetByName("badge_details");
    if (
      assetByName != null &&
      ((this._badgeDetails = this._widget?.windowManager?.buildFromXML(assetByName.content)),
      this._badgeDetails == null)
    )
      throw new Error("Failed to construct window from XML!");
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
      let u = this.isUncommonBadgeRarityEnabled();
      if (f != null) {
        f.textColor = 16777215;
        f.text =
          this._widget?.localizations?.getLocalizationWithParams(
            "badge.rarity.badge",
            "",
            "rarity",
            this._widget?.localizations?.getLocalization(
              BadgeRarity.getLabelLocalizationKey(selectedBadgeData.badgeRarityId, u),
            ) ?? "",
          ) ?? "";
      }
      if (c != null && f != null) {
        c.text = f.text;
      }
      if (d != null) {
        d.color = BadgeRarity.getWhiteBackgroundTagColor(selectedBadgeData.badgeRarityId, u);
      }
    }
    let _ = selectedBadgeData != null && BadgeLeaderboardUtil.shouldShowOwnerCount(selectedBadgeData.ownerCount);
    if (l != null) {
      l.visible = _;
      l.text = "";
      if (_ && selectedBadgeData != null) {
        l.text =
          this._widget?.localizations?.getLocalizationWithParams(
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
  updateInfo(roomWidgetUserInfoUpdateEvent, t = true, r = true) {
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
    if (r) {
      this.updateBadges(roomWidgetUserInfoUpdateEvent.badges, roomWidgetUserInfoUpdateEvent.selectedBadges, t);
    }
  }
  updateWornCollectibles(e) {
    let handlerContainer = this._widget?.handlerContainer;
    let collectibles = handlerContainer?.roomSession?.userDataManager.getUserDataByIndex(e)?.collectibles;
    let a = [];
    let s = collectibles?.wornCollectibles.filter((o) => o.collectibleSerialNumber > 0) ?? [];
    if (s.length > 0) {
      let floorItemsDataByCategory =
        handlerContainer?.sessionDataManager?.getFloorItemsDataByCategory(FurniCategory.FIGURE_PURCHASABLE_SET) ?? [];
      for (let d of s) {
        let c = String(d.collectibleSetId);
        let f = floorItemsDataByCategory.find((l) => l.customParams.split(",").some((b) => b.trim() === c));
        if (!(f == null || a.some((l) => l.name === f.localizedName && l.serial === d.collectibleSerialNumber))) {
          a.push({
            furniId: f.id,
            name: f.localizedName,
            serial: d.collectibleSerialNumber,
            size: d.collectibleSeriesSize,
          });
        }
      }
    }
    this._wornCollectibles?.update(collectibles?.wornFigure ?? "", a);
  }
  closeWornCollectibles() {
    this._wornCollectibles?.close();
  }
  set badgesRank(e) {
    let listItemByName = this._infostandElementList?.getListItemByName("badges_rank_spacer");
    let listItemByName2 = this._infostandElementList?.getListItemByName("badges_rank_region");
    let childByName = listItemByName2?.getChildByName("badges_rank_text");
    if (listItemByName == null || listItemByName2 == null || childByName == null) return;
    let s = e >= 0;
    let visible = listItemByName2.visible;
    listItemByName.visible = s;
    listItemByName2.visible = s;
    if (s) {
      childByName.text =
        this._widget?.localizations?.getLocalizationWithParams("infostand.text.badges_rank", "", "rank", `#${e}`) ?? "";
    }
    if (s !== visible) {
      this._infostandElementList?.arrangeListItems();
    }
    this.updateWindow();
  }
  onTagSelected = __name((e) => {
    let target = e.target;
    if (target != null) {
      this._widget?.messageListener?.processWidgetMessage(new RoomWidgetRoomTagSearchMessage(target.text));
    }
  }, "onTagSelected");
  onMottoKeyboard = __name((e) => {
    let listItemByName = this._infostandElementList?.getListItemByName("motto_container");
    let childByName = listItemByName?.findChildByName("motto_text");
    if (!(listItemByName == null || childByName == null || this._widget == null)) {
      if (e.keyCode === Keyboard.ENTER) {
        let timer = getTimer();
        let localization = this._widget.localizations?.getLocalization("infostand.motto.change") ?? "";
        if (
          timer - this._lastMottoChangeTime > this.MOTTO_CHANGE_MIN_INTERVAL_MS &&
          childByName.text !== localization
        ) {
          this._widget.messageListener?.processWidgetMessage(new RoomWidgetChangeMottoMessage(childByName.text));
          this._lastMottoChangeTime = timer;
          childByName.textColor = this.MOTTO_UNCHANGED_COLOR;
          childByName.unfocus?.();
        }
      } else childByName.textColor = this.MOTTO_EDITED_COLOR;
      childByName.height = Math.min(childByName.textHeight + this.ITEM_SPACER, this.MAX_MOTTO_HEIGHT);
      childByName.height = Math.max(childByName.height, this.MIN_MOTTO_HEIGHT);
      listItemByName.height = childByName.height + this.MOTTO_TEXT_OFFSET;
    }
  }, "onMottoKeyboard");
  onMottoClicked = __name((e) => {
    let listItemByName = this._infostandElementList?.getListItemByName("motto_container");
    let childByName = listItemByName?.findChildByName("motto_text");
    if (!(listItemByName == null || childByName == null || this._widget == null)) {
      if (childByName.text === (this._widget.localizations?.getLocalization("infostand.motto.change") ?? "")) {
        childByName.text = "";
      }
      childByName.textColor = this.MOTTO_EDITED_COLOR;
    }
  }, "onMottoClicked");
  onButtonClicked = __name((e) => {
    let target = e.target;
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
  onProfileLink = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      let userId = this._widget?.userData?.userId ?? 0;
      this._widget?.messageListener?.processWidgetMessage(
        new RoomWidgetOpenProfileMessage(RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE, userId, "infoStand_userView"),
      );
    }
    if (t.name === "profile_link" && this._profileLink != null) {
      let childByName = this._profileLink.findChildByName("name_text");
      if (childByName == null) return;
      if (e.type === WindowMouseEvent.OVER) {
        childByName.textColor = InfoStandUserView.LINK_COLOR_ACTIONS_HOVER;
      } else {
        if (e.type === WindowMouseEvent.OUT) {
          childByName.textColor = InfoStandUserView.LINK_COLOR_ACTIONS_DEFAULT;
        }
      }
    }
  }, "onProfileLink");
  onRelationshipUserNameLinkClicked = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._widget?.handlerContainer?.connection?.send(new GetExtendedProfileMessageComposer(t.id));
    }
  }, "onRelationshipUserNameLinkClicked");
  onClose = __name((e) => {
    this._widget?.close();
  }, "onClose");
  selectGroupBadge = __name((e) => {
    if (this._widget?.userData == null || this._widget.userData.groupId < 0) return;
    let t = this._widget.userData.type === RoomWidgetUserInfoUpdateEvent.OWN_USER;
    this._widget.messageListener?.processWidgetMessage(
      new RoomWidgetGetBadgeDetailsMessage(t, this._widget.userData.groupId),
    );
  }, "selectGroupBadge");
  showGroupBadgeInfo = __name((e) => {
    if (this._widget?.userData == null || this._widget.userData.groupId < 0 || e.window == null) return;
    this.populateBadgeDetails(this._widget.userData.groupName, "", null);
    let flashRectangle = new FlashRectangle();
    e.window.getGlobalRectangle(flashRectangle);
    if (this._badgeDetails != null) {
      this._badgeDetails.x = flashRectangle.left - this._badgeDetails.width;
      this._badgeDetails.y = flashRectangle.top + (flashRectangle.height - this._badgeDetails.height) / 2;
    }
  }, "showGroupBadgeInfo");
  hideGroupBadgeInfo = __name((e) => {
    this.disposeBadgeDetails();
  }, "hideGroupBadgeInfo");
  showBadgeInfo = __name((e) => {
    if (e.window == null || this._widget?.userData == null) return;
    let t = Number(e.window.name.replace("badge_", ""));
    if (t < 0) return;
    let r = this._widget.userData.badges[t];
    let selectedBadge = this._widget.userData.getSelectedBadge(t);
    let widget = e.window.widget;
    if (typeof r != "string") return;
    if (widget != null && widget.glowColor >= 0) {
      widget.playGlow(widget.glowColor);
    }
    this.populateBadgeDetails(
      this._widget.localizations?.getBadgeName(r) ?? "",
      this._widget.localizations?.getBadgeDesc(r) ?? "",
      selectedBadge,
    );
    if (this._badgeDetails?.desktop != null) {
      this._badgeDetails.desktop.addChild(this._badgeDetails);
    }
    let flashRectangle = new FlashRectangle();
    e.window.getGlobalRectangle(flashRectangle);
    if (this._badgeDetails != null) {
      this._badgeDetails.x = flashRectangle.left - this._badgeDetails.width;
      this._badgeDetails.y = flashRectangle.top + (flashRectangle.height - this._badgeDetails.height) / 2;
    }
  }, "showBadgeInfo");
  hideBadgeInfo = __name((e) => {
    this.disposeBadgeDetails();
  }, "hideBadgeInfo");
  onBadgesRankClicked = __name((e, t) => {
    if (e.type !== WindowMouseEvent.CLICK || this._widget?.userData == null || this._widget.userData.badgesRank < 0)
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
  updateBadges(e, t, r) {
    this.clearBadges();
    if (t != null && t.length > 0) {
      for (let a of t)
        if (!(!(a instanceof SelectedBadgeData) || a.slotIndex < 0 || a.slotIndex > 4)) {
          this.setBadge(a.slotIndex, a.badgeCode, a, r);
        }
      return;
    }
    if (e != null)
      for (let a = 0; a < e.length && a < 5; a++) {
        let s = e[a];
        if (typeof s == "string") {
          this.setBadge(a, s);
        }
      }
  }
  clearBadgeGlowEffects() {
    for (let i = 0; i < 5; i++) this.getBadgeWidget(i)?.clearGlow();
  }
  getBadgeWidget(e) {
    return this._border?.findChildByName(`badge_${e}`)?.widget ?? null;
  }
};
