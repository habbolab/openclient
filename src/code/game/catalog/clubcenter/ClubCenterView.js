var ClubCenterView = class {
  constructor(controller, windowManagerComponent, figure) {
    this._controller = controller;
    this._figure = figure;
    let controller2 = this._controller;
    if (
      controller2 == null ||
      ((this._window = windowManagerComponent.buildFromXML(
        controller2.assets.getAssetByName("club_center_xml")?.content,
      )),
      this.container == null)
    )
      return;
    let window = this._window;
    if (window == null) return;
    if (controller2.isKickbackEnabled()) {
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
    controller2.getOffers();
    window.center();
    window.addEventListener?.(WindowEvent.WINDOW_EVENT_RELOCATE, this.onRelocate);
    this._widget = window.findChildByName("avatar")?.widget ?? null;
    let avatarImage =
      controller2.avatarRenderManager_?.createAvatarImage(figure, AvatarScaleType.LARGE, null, this) ?? null;
    if (avatarImage != null) {
      avatarImage.setDirection(AvatarSetType.FULL, 4);
      this._widget?.showPreview(avatarImage.getCroppedImage(AvatarSetType.FULL));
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
  dataReceived(scrKickbackData, purse, unclaimedGifts, bitmapData) {
    let clubStatus = this._controller?.resolveClubStatus() ?? ClubStatus.NONE;
    this.setElementText("status_title", "${hccenter.status." + clubStatus + "}");
    if (scrKickbackData == null || purse == null) {
      this.setElementVisibility("gift_content", false);
      this.setElementVisibility("special_container", false);
      return;
    }
    this.setElementVisibility("gift_content", true);
    let statusInfo = this.getLocalization("hccenter.status." + clubStatus + ".info");
    statusInfo = statusInfo.replace("%timeleft%", this.formatMinutes(purse.minutesUntilExpiration ?? 0));
    statusInfo = statusInfo.replace("%joindate%", scrKickbackData.firstSubscriptionDate);
    statusInfo = statusInfo.replace("%streakduration%", this.formatDays(scrKickbackData.currentHcStreak));
    this.setElementText("status_info", statusInfo);
    let childByName = this.container?.findChildByName("hc_badge");
    if (childByName != null && bitmapData != null) {
      childByName.bitmap = bitmapData;
    }
    if (this._controller?.isKickbackEnabled()) {
      if (scrKickbackData.timeUntilPayday < 60) {
        this.setElementText("special_time_content", this.getLocalization("hccenter.special.time.soon"));
      } else {
        this.setElementText("special_time_content", this.formatMinutes(scrKickbackData.timeUntilPayday));
      }
      this.setElementVisibility("special_time_content", true);
      let creditReward = scrKickbackData.creditRewardForMonthlySpent + scrKickbackData.creditRewardForStreakBonus;
      if (creditReward > 0) {
        this.setElementVisibility("special_amount_icon", true);
        this.setElementVisibility("special_amount_title", true);
        this.setElementVisibility("special_amount_content", true);
        this.setElementVisibility("special_breakdown_link", true);
        this.setElementText(
          "special_amount_content",
          this.getLocalization("hccenter.special.sum").replace("%credits%", String(creditReward)),
        );
      }
    }
    let button = this.container?.findChildByName("btn_gift");
    if (clubStatus === ClubStatus.ACTIVE && unclaimedGifts > 0) {
      if (button != null) {
        button.caption = "${hccenter.btn.gifts.redeem}";
      }
      this.setElementText(
        "gift_info",
        this.getLocalization("hccenter.unclaimedgifts").replace("%unclaimedgifts%", String(unclaimedGifts)),
      );
    } else {
      if (button != null) {
        button.caption = "${hccenter.btn.gifts.view}";
      }
      this.setElementText("gift_info", this.getLocalization("hccenter.gift.info"));
    }
    button = this.container?.findChildByName("btn_buy");
    if (button != null) {
      button.caption = clubStatus === ClubStatus.ACTIVE ? "${hccenter.btn.extend}" : "${hccenter.btn.buy}";
    }
  }
  avatarImageReady(figure) {
    if (figure !== this._figure) return;
    let avatarImage =
      this._controller?.avatarRenderManager_?.createAvatarImage(this._figure, AvatarScaleType.LARGE, null, this) ??
      null;
    if (avatarImage != null) {
      avatarImage.setDirection(AvatarSetType.FULL, 4);
      this._widget?.showPreview(avatarImage.getCroppedImage(AvatarSetType.FULL));
    }
  }
  getSpecialCalloutAnchor() {
    return this.container?.findChildByName("special_content_postit") ?? null;
  }
  get disposed() {
    return this._controller == null;
  }
  setVideoOfferButtonVisibility(visible, enabled) {
    let childByName = this._window?.findChildByName("btn_earn");
    if (childByName != null) {
      childByName.visible = visible;
      if (enabled) {
        childByName.enable();
        childByName.alpha = 0;
      } else {
        childByName.disable();
        childByName.alpha = 0.2 * 255;
      }
    }
  }
  onInput = __name((event, target) => {
    let mouseEvent = event;
    let targetWindow = target;
    if (
      !(mouseEvent == null || targetWindow == null || this._controller == null) &&
      mouseEvent.type === WindowMouseEvent.CLICK
    )
      switch ((mouseEvent.stopImmediatePropagation(), mouseEvent.stopPropagation(), targetWindow.name)) {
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
  setElementText(elementName, text) {
    let childByName = this.container?.findChildByName(elementName);
    if (childByName != null) {
      childByName.text = text;
    }
  }
  setElementVisibility(elementName, visible) {
    let childByName = this.container?.findChildByName(elementName);
    if (childByName != null) {
      childByName.visible = visible;
    }
  }
  removeElement_(elementName) {
    let childByName = this.container?.findChildByName(elementName);
    let parent = childByName?.parent;
    if (childByName != null && parent != null) {
      parent.removeChild(childByName);
    }
  }
  getLocalization(key) {
    return this._controller?.localization?.getLocalization(key, key) ?? "";
  }
  formatMinutes(minutes) {
    return FriendlyTime.getShortFriendlyTime(this._controller?.localization, minutes * 60);
  }
  formatDays(days) {
    return FriendlyTime.getShortFriendlyTime(this._controller?.localization, days * 86400);
  }
};
