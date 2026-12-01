var ClubCenterView = class {
  constructor(e, t, r) {
    this._controller = e;
    this._figure = r;
    let a = this._controller;
    if (
      a == null ||
      ((this._window = t.buildFromXML(a.assets.getAssetByName("club_center_xml")?.content)), this.container == null)
    )
      return;
    let s = this._window;
    if (s == null) return;
    if (a.isKickbackEnabled()) {
      this.setElementVisibility("special_amount_icon", false);
      this.setElementVisibility("special_amount_title", false);
      this.setElementVisibility("special_amount_content", false);
      this.setElementVisibility("special_breakdown_link", false);
      this.setElementVisibility("special_time_content", false);
    } else {
      this.removeElement_("special_breakdown_link");
      this.removeElement_("special_content");
      this.removeElement_("special_content_postit");
      this.container.invalidate();
    }
    this.setElementVisibility("btn_earn", false);
    a.getOffers();
    s.center();
    s.addEventListener?.(WindowEvent.WINDOW_EVENT_RELOCATE, this.onRelocate);
    this._widget = s.findChildByName("avatar")?.widget ?? null;
    let o = a.avatarRenderManager_?.createAvatarImage(r, AvatarScaleType.LARGE, null, this) ?? null;
    if (o != null) {
      o.setDirection(AvatarSetType.FULL, 4);
      this._widget?.showPreview(o.getCroppedImage(AvatarSetType.FULL));
    }
    this.container.procedure = this.onInput;
  }
  static {
    __name(this, "ClubCenterView");
  }
  _window = null;
  _widget = null;
  _figure;
  dispose() {
    if (this._window != null) {
      this._window.removeEventListener?.(WindowEvent.WINDOW_EVENT_RELOCATE, this.onRelocate);
      this._window.dispose();
      this._window = null;
    }
    this._controller = null;
    this._widget = null;
  }
  dataReceived(e, t, r, a) {
    let s = this._controller?.resolveClubStatus() ?? ClubStatus.NONE;
    this.setElementText("status_title", "${hccenter.status." + s + "}");
    if (e == null || t == null) {
      this.setElementVisibility("gift_content", false);
      this.setElementVisibility("special_container", false);
      return;
    }
    this.setElementVisibility("gift_content", true);
    let o = this.getLocalization("hccenter.status." + s + ".info");
    o = o.replace("%timeleft%", this.formatMinutes(t.minutesUntilExpiration ?? 0));
    o = o.replace("%joindate%", e.firstSubscriptionDate);
    o = o.replace("%streakduration%", this.formatDays(e.currentHcStreak));
    this.setElementText("status_info", o);
    let d = this.container?.findChildByName("hc_badge");
    if (d != null && a != null) {
      d.bitmap = a;
    }
    if (this._controller?.isKickbackEnabled()) {
      if (e.timeUntilPayday < 60) {
        this.setElementText("special_time_content", this.getLocalization("hccenter.special.time.soon"));
      } else {
        this.setElementText("special_time_content", this.formatMinutes(e.timeUntilPayday));
      }
      this.setElementVisibility("special_time_content", true);
      let f = e.creditRewardForMonthlySpent + e.creditRewardForStreakBonus;
      if (f > 0) {
        this.setElementVisibility("special_amount_icon", true);
        this.setElementVisibility("special_amount_title", true);
        this.setElementVisibility("special_amount_content", true);
        this.setElementVisibility("special_breakdown_link", true);
        this.setElementText(
          "special_amount_content",
          this.getLocalization("hccenter.special.sum").replace("%credits%", String(f)),
        );
      }
    }
    let c = this.container?.findChildByName("btn_gift");
    if (s === ClubStatus.ACTIVE && r > 0) {
      if (c != null) {
        c.caption = "${hccenter.btn.gifts.redeem}";
      }
      this.setElementText(
        "gift_info",
        this.getLocalization("hccenter.unclaimedgifts").replace("%unclaimedgifts%", String(r)),
      );
    } else {
      if (c != null) {
        c.caption = "${hccenter.btn.gifts.view}";
      }
      this.setElementText("gift_info", this.getLocalization("hccenter.gift.info"));
    }
    c = this.container?.findChildByName("btn_buy");
    if (c != null) {
      c.caption = s === ClubStatus.ACTIVE ? "${hccenter.btn.extend}" : "${hccenter.btn.buy}";
    }
  }
  avatarImageReady(e) {
    if (e !== this._figure) return;
    let t =
      this._controller?.avatarRenderManager_?.createAvatarImage(this._figure, AvatarScaleType.LARGE, null, this) ??
      null;
    if (t != null) {
      t.setDirection(AvatarSetType.FULL, 4);
      this._widget?.showPreview(t.getCroppedImage(AvatarSetType.FULL));
    }
  }
  getSpecialCalloutAnchor() {
    return this.container?.findChildByName("special_content_postit") ?? null;
  }
  get disposed() {
    return this._controller == null;
  }
  setVideoOfferButtonVisibility(e, t) {
    let r = this._window?.findChildByName("btn_earn");
    if (r != null) {
      r.visible = e;
      if (t) {
        r.enable();
        r.alpha = 0;
      } else {
        r.disable();
        r.alpha = 0.2 * 255;
      }
    }
  }
  onInput = __name((e, t) => {
    let r = e;
    let a = t;
    if (!(r == null || a == null || this._controller == null) && r.type === WindowMouseEvent.CLICK)
      switch ((r.stopImmediatePropagation(), r.stopPropagation(), a.name)) {
        case "header_button_close":
          this._controller.removeView();
          break;
        case "special_infolink":
          this._controller.openPaydayHelpPage();
          break;
        case "special_breakdown_link":
          this._controller.showPaydayBreakdownView();
          break;
        case "general_infolink":
          this._controller.openHelpPage();
          break;
        case "btn_gift":
          this._controller.openClubGiftPage();
          break;
        case "btn_buy":
          this._controller.openPurchasePage();
          break;
        case "btn_earn":
          this._controller.offerCenter?.showVideo();
          break;
        default:
          return;
      }
  }, "onInput");
  onRelocate = __name(() => {
    this._controller?.removeBreakdown();
  }, "onRelocate");
  get container() {
    return this._window;
  }
  setElementText(e, t) {
    let r = this.container?.findChildByName(e);
    if (r != null) {
      r.text = t;
    }
  }
  setElementVisibility(e, t) {
    let r = this.container?.findChildByName(e);
    if (r != null) {
      r.visible = t;
    }
  }
  removeElement_(e) {
    let t = this.container?.findChildByName(e);
    let r = t?.parent;
    if (t != null && r != null) {
      r.removeChild(t);
    }
  }
  getLocalization(e) {
    return this._controller?.localization?.getLocalization(e, e) ?? "";
  }
  formatMinutes(e) {
    return FriendlyTime.getShortFriendlyTime(this._controller?.localization, e * 60);
  }
  formatDays(e) {
    return FriendlyTime.getShortFriendlyTime(this._controller?.localization, e * 86400);
  }
};
