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
  constructor(e, t) {
    this._widget = e;
    this.createWindow(t);
    if (this._border != null) {
      this._wornCollectibles = new InfoStandWornCollectiblesView(e, this._border);
    }
    this._tagRenderer = new TagListRenderer(e, this.onTagSelected);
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
    let t = this._profileLink.findChildByName("name_text");
    if (t != null) {
      t.text = e;
      t.visible = true;
    }
  }
  set realName(e) {
    let t = this._infostandElementList?.getListItemByName("realname_text");
    if (!(t == null || this._widget == null)) {
      if (e.length === 0) {
        t.text = "";
      } else {
        this._widget.localizations?.registerParameter("infostand.text.realname", "realname", e);
        t.text = this._widget.localizations?.getLocalization("infostand.text.realname") ?? "";
      }
      t.height = t.textHeight + this.ITEM_SPACER;
      t.visible = e.length > 0;
    }
  }
  set achievementScore(e) {
    if (!this._widget?.isActivityDisplayEnabled) return;
    let t = this._infostandElementList?.getListItemByName("score_value");
    if (t != null) {
      t.text = String(e);
    }
  }
  set carryItem(e) {
    let t = this._infostandElementList?.getListItemByName("handitem_txt");
    let r = this._infostandElementList?.getListItemByName("handitem_spacer");
    if (t == null || r == null || this._widget == null) return;
    if (e > 0 && e < 999999) {
      let o = this._widget.localizations?.getLocalization(`handitem${e}`, `handitem${e}`) ?? `handitem${e}`;
      this._widget.localizations?.registerParameter("infostand.text.handitem", "item", o);
      t.text = this._widget.localizations?.getLocalization("infostand.text.handitem") ?? "";
    }
    t.height = t.textHeight + this.ITEM_SPACER;
    let a = t.visible;
    let s = e > 0 && e < 999999;
    t.visible = s;
    r.visible = s;
    if (s !== a) {
      this._infostandElementList?.arrangeListItems();
    }
    this.updateWindow();
  }
  set xp(e) {
    let t = this._infostandElementList?.getListItemByName("xp_text");
    let r = this._infostandElementList?.getListItemByName("xp_spacer");
    if (t == null || r == null || this._widget == null) return;
    this._widget.localizations?.registerParameter("infostand.text.xp", "xp", e.toString());
    t.text = this._widget.localizations?.getLocalization("infostand.text.xp") ?? "";
    t.height = t.textHeight + this.ITEM_SPACER;
    let a = t.visible;
    let s = e > 0;
    t.visible = s;
    r.visible = s;
    if (s !== a) {
      this._infostandElementList?.arrangeListItems();
    }
    this.updateWindow();
  }
  setFigure(e) {
    let r = this._border?.findChildByName("avatar_image")?.widget;
    if (r != null) {
      r.figure = e;
    }
  }
  setMotto(e, t) {
    let r = this._infostandElementList?.getListItemByName("motto_container");
    let a = r?.findChildByName("changemotto.image");
    let s = r?.findChildByName("motto_text");
    let o = this._infostandElementList?.getListItemByName("motto_spacer");
    if (r == null || s == null || o == null || this._widget == null) return;
    let d = e ?? "";
    if (t) {
      if (a != null) {
        a.visible = true;
      }
      if (d === "") {
        s.text = this._widget.localizations?.getLocalization("infostand.motto.change") ?? "";
        s.textColor = this.MOTTO_EDITED_COLOR;
      } else {
        s.text = d;
        s.textColor = this.MOTTO_UNCHANGED_COLOR;
      }
      s.enable();
    } else {
      if (a != null) {
        a.visible = false;
      }
      s.text = d;
      s.textColor = this.MOTTO_UNCHANGED_COLOR;
      s.disable();
    }
    if (!(this._widget.config?.getBoolean("infostand.motto.change.enabled") ?? false)) {
      s.disable();
    }
    s.height = Math.min(s.textHeight + this.ITEM_SPACER, this.MAX_MOTTO_HEIGHT);
    s.height = Math.max(s.height, this.MIN_MOTTO_HEIGHT);
    r.height = s.height + this.MOTTO_TEXT_OFFSET;
    s.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onMottoKeyboard);
    s.removeEventListener(WindowMouseEvent.CLICK, this.onMottoClicked);
    if (t) {
      s.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onMottoKeyboard);
      s.addEventListener(WindowMouseEvent.CLICK, this.onMottoClicked);
    }
    let c = s.text.toLowerCase().indexOf("crikey") >= 0;
    let f = this._border?.findChildByName("sticker_croco");
    let l = this._border?.findChildByName("avatar_image");
    if (f != null) {
      f.visible = c;
    }
    if (l != null) {
      l.visible = !c;
    }
    this.updateWindow();
  }
  setBadge(e, t, r = null, a = false) {
    let o = this._border?.findChildByName(`badge_${e}`)?.widget;
    if (o != null) {
      let d = this.isUncommonBadgeRarityEnabled();
      o.badgeId = t;
      o.glowColor =
        r != null && BadgeRarity.isStandaloneTier(r.badgeRarityId, d)
          ? BadgeRarity.getGlowColor(r.badgeRarityId, d)
          : -1;
      if (t != null && t !== "" && a && o.glowColor >= 0) {
        o.playGlow(o.glowColor);
      }
    }
  }
  isUncommonBadgeRarityEnabled() {
    return this._widget?.config?.getBoolean("badge_rarity.uncommon") ?? false;
  }
  clearBadges() {
    this.clearBadgeGlowEffects();
    for (let e = 0; e < 5; e++) {
      let r = this._border?.findChildByName(`badge_${e}`)?.widget;
      if (r != null) {
        r.badgeId = "";
      }
    }
  }
  clearGroupBadge() {
    let t = this._border?.findChildByName("badge_group")?.widget;
    if (t != null) {
      t.badgeId = "";
    }
  }
  setGroupBadge(e) {
    let r = this._border?.findChildByName("badge_group")?.widget;
    if (r != null) {
      r.badgeId = e;
    }
  }
  update(e, t = true, r = false) {
    if (!r) {
      this.clearBadges();
      this.clearGroupBadge();
      this.setGroupBadge(e.groupBadgeId);
    }
    this.updateInfo(e, t, !r);
  }
  setRelationshipStatuses(e) {
    if (!(this._border == null || this._widget == null))
      for (let t of RelationshipStatusEnum.displayableStatuses) {
        let r = RelationshipStatusEnum.statusAsString(t);
        let a = this._border.findChildByName(`relationship_${r}`);
        let s = e.getValue(t);
        if (a == null || s == null) {
          if (a != null) {
            a.visible = false;
          }
          continue;
        }
        a.visible = s.friendCount > 0;
        let o = this._border.findChildByName(`${r}_randomusername`);
        if (o != null) {
          o.caption = s.randomFriendName;
          o.id = s.randomFriendId;
        }
        let d = this._border.findChildByName(`${r}_others`);
        if (d != null) {
          d.visible = s.friendCount > 1;
        }
        this._widget.localizations?.registerParameter(
          `infostand.relstatus.${r}.others`,
          "amount",
          String(s.friendCount - 1),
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
    let t = this._widget?.assets?.getAssetByName("user_view");
    this._window = this._widget?.windowManager?.buildFromXML(t?.content);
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
        let f = this._border.findChildByName(c);
        if (f != null) {
          f.procedure = this.onRelationshipUserNameLinkClicked;
        }
      }
    }
    this._window.name = e;
    let r = this._border?.findChildByName("home_icon");
    if (r != null) {
      let f = this._widget?.assets?.getAssetByName("icon_home")?.content;
      if (f != null) {
        r.bitmap = new BitmapData(r.width, r.height, true, 0);
        r.bitmap.copyPixels(f, f.rect, new FlashPoint(0, 0));
      }
      this._border?.findChildByName("home_icon")?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    }
    this._widget?.mainContainer.addChild(this._window);
    this._border?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    for (let c = 0; c < 5; c++) {
      let f = this._border?.findChildByName(`badge_${c}`);
      f?.addEventListener(WindowMouseEvent.OVER, this.showBadgeInfo);
      f?.addEventListener(WindowMouseEvent.OUT, this.hideBadgeInfo);
    }
    let s = this._border?.findChildByName("badge_group");
    s?.addEventListener(WindowMouseEvent.CLICK, this.selectGroupBadge);
    s?.addEventListener(WindowMouseEvent.OVER, this.showGroupBadgeInfo);
    s?.addEventListener(WindowMouseEvent.OUT, this.hideGroupBadgeInfo);
    let o = this._border?.findChildByName("avatar_image_profile_link");
    if (o != null) {
      o.procedure = this.onProfileLink;
    }
    let d = this._border?.findChildByName("badges_rank_region");
    if (d != null) {
      d.procedure = this.onBadgesRankClicked;
    }
    if (this._widget?.isActivityDisplayEnabled) {
      let c = this._border?.findChildByName("score_spacer");
      let f = this._border?.findChildByName("score_value");
      let l = this._border?.findChildByName("score_text");
      if (c != null) {
        c.visible = true;
      }
      if (f != null) {
        f.visible = true;
      }
      if (l != null) {
        l.visible = true;
      }
    }
  }
  createBadgeDetails() {
    if (this._badgeDetails != null) return;
    let e = this._widget?.assets?.getAssetByName("badge_details");
    if (
      e != null &&
      ((this._badgeDetails = this._widget?.windowManager?.buildFromXML(e.content)), this._badgeDetails == null)
    )
      throw new Error("Failed to construct window from XML!");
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
      let u = this.isUncommonBadgeRarityEnabled();
      if (f != null) {
        f.textColor = 16777215;
        f.text =
          this._widget?.localizations?.getLocalizationWithParams(
            "badge.rarity.badge",
            "",
            "rarity",
            this._widget?.localizations?.getLocalization(BadgeRarity.getLabelLocalizationKey(r.badgeRarityId, u)) ?? "",
          ) ?? "";
      }
      if (c != null && f != null) {
        c.text = f.text;
      }
      if (d != null) {
        d.color = BadgeRarity.getWhiteBackgroundTagColor(r.badgeRarityId, u);
      }
    }
    let _ = r != null && BadgeLeaderboardUtil.shouldShowOwnerCount(r.ownerCount);
    if (l != null) {
      l.visible = _;
      l.text = "";
      if (_ && r != null) {
        l.text =
          this._widget?.localizations?.getLocalizationWithParams(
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
  updateInfo(e, t = true, r = true) {
    this.name = e.name;
    this.setMotto(e.motto, e.type === RoomWidgetUserInfoUpdateEvent.OWN_USER);
    this.achievementScore = e.achievementScore;
    this.badgesRank = e.badgesRank;
    this.carryItem = e.carryItem;
    this.xp = e.xp;
    this.setFigure(e.figure);
    this.updateWornCollectibles(e.userRoomId);
    if (r) {
      this.updateBadges(e.badges, e.selectedBadges, t);
    }
  }
  updateWornCollectibles(e) {
    let t = this._widget?.handlerContainer;
    let r = t?.roomSession?.userDataManager.getUserDataByIndex(e)?.collectibles;
    let a = [];
    let s = r?.wornCollectibles.filter((o) => o.collectibleSerialNumber > 0) ?? [];
    if (s.length > 0) {
      let o = t?.sessionDataManager?.getFloorItemsDataByCategory(FurniCategory.FIGURE_PURCHASABLE_SET) ?? [];
      for (let d of s) {
        let c = String(d.collectibleSetId);
        let f = o.find((l) => l.customParams.split(",").some((b) => b.trim() === c));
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
    this._wornCollectibles?.update(r?.wornFigure ?? "", a);
  }
  closeWornCollectibles() {
    this._wornCollectibles?.close();
  }
  set badgesRank(e) {
    let t = this._infostandElementList?.getListItemByName("badges_rank_spacer");
    let r = this._infostandElementList?.getListItemByName("badges_rank_region");
    let a = r?.getChildByName("badges_rank_text");
    if (t == null || r == null || a == null) return;
    let s = e >= 0;
    let o = r.visible;
    t.visible = s;
    r.visible = s;
    if (s) {
      a.text =
        this._widget?.localizations?.getLocalizationWithParams("infostand.text.badges_rank", "", "rank", `#${e}`) ?? "";
    }
    if (s !== o) {
      this._infostandElementList?.arrangeListItems();
    }
    this.updateWindow();
  }
  onTagSelected = __name((e) => {
    let t = e.target;
    if (t != null) {
      this._widget?.messageListener?.processWidgetMessage(new RoomWidgetRoomTagSearchMessage(t.text));
    }
  }, "onTagSelected");
  onMottoKeyboard = __name((e) => {
    let t = this._infostandElementList?.getListItemByName("motto_container");
    let r = t?.findChildByName("motto_text");
    if (!(t == null || r == null || this._widget == null)) {
      if (e.keyCode === Keyboard.ENTER) {
        let a = getTimer();
        let s = this._widget.localizations?.getLocalization("infostand.motto.change") ?? "";
        if (a - this._lastMottoChangeTime > this.MOTTO_CHANGE_MIN_INTERVAL_MS && r.text !== s) {
          this._widget.messageListener?.processWidgetMessage(new RoomWidgetChangeMottoMessage(r.text));
          this._lastMottoChangeTime = a;
          r.textColor = this.MOTTO_UNCHANGED_COLOR;
          r.unfocus?.();
        }
      } else r.textColor = this.MOTTO_EDITED_COLOR;
      r.height = Math.min(r.textHeight + this.ITEM_SPACER, this.MAX_MOTTO_HEIGHT);
      r.height = Math.max(r.height, this.MIN_MOTTO_HEIGHT);
      t.height = r.height + this.MOTTO_TEXT_OFFSET;
    }
  }, "onMottoKeyboard");
  onMottoClicked = __name((e) => {
    let t = this._infostandElementList?.getListItemByName("motto_container");
    let r = t?.findChildByName("motto_text");
    if (!(t == null || r == null || this._widget == null)) {
      if (r.text === (this._widget.localizations?.getLocalization("infostand.motto.change") ?? "")) {
        r.text = "";
      }
      r.textColor = this.MOTTO_EDITED_COLOR;
    }
  }, "onMottoClicked");
  onButtonClicked = __name((e) => {
    let t = e.target;
    let r = this._widget?.userData?.userId ?? 0;
    if (!(t == null || t.name !== "home_icon" || r <= 0)) {
      this._widget?.messageListener?.processWidgetMessage(
        new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.OPEN_HOME_PAGE, r),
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
      let r = this._widget?.userData?.userId ?? 0;
      this._widget?.messageListener?.processWidgetMessage(
        new RoomWidgetOpenProfileMessage(RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE, r, "infoStand_userView"),
      );
    }
    if (t.name === "profile_link" && this._profileLink != null) {
      let r = this._profileLink.findChildByName("name_text");
      if (r == null) return;
      if (e.type === WindowMouseEvent.OVER) {
        r.textColor = InfoStandUserView.LINK_COLOR_ACTIONS_HOVER;
      } else {
        if (e.type === WindowMouseEvent.OUT) {
          r.textColor = InfoStandUserView.LINK_COLOR_ACTIONS_DEFAULT;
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
    let t = new FlashRectangle();
    e.window.getGlobalRectangle(t);
    if (this._badgeDetails != null) {
      this._badgeDetails.x = t.left - this._badgeDetails.width;
      this._badgeDetails.y = t.top + (t.height - this._badgeDetails.height) / 2;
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
    let a = this._widget.userData.getSelectedBadge(t);
    let s = e.window.widget;
    if (typeof r != "string") return;
    if (s != null && s.glowColor >= 0) {
      s.playGlow(s.glowColor);
    }
    this.populateBadgeDetails(
      this._widget.localizations?.getBadgeName(r) ?? "",
      this._widget.localizations?.getBadgeDesc(r) ?? "",
      a,
    );
    if (this._badgeDetails?.desktop != null) {
      this._badgeDetails.desktop.addChild(this._badgeDetails);
    }
    let o = new FlashRectangle();
    e.window.getGlobalRectangle(o);
    if (this._badgeDetails != null) {
      this._badgeDetails.x = o.left - this._badgeDetails.width;
      this._badgeDetails.y = o.top + (o.height - this._badgeDetails.height) / 2;
    }
  }, "showBadgeInfo");
  hideBadgeInfo = __name((e) => {
    this.disposeBadgeDetails();
  }, "hideBadgeInfo");
  onBadgesRankClicked = __name((e, t) => {
    if (e.type !== WindowMouseEvent.CLICK || this._widget?.userData == null || this._widget.userData.badgesRank < 0)
      return;
    let r = this._widget.handlerContainer?.roomEngine;
    r?.context.createLinkEvent(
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
    for (let e = 0; e < 5; e++) this.getBadgeWidget(e)?.clearGlow();
  }
  getBadgeWidget(e) {
    return this._border?.findChildByName(`badge_${e}`)?.widget ?? null;
  }
};
