var EarningsView = class EarningsView {
  static {
    __name(this, "EarningsView");
  }
  static INVALID_CATEGORY_INDEX = -1;
  _controller;
  _window;
  _rewardCategories = [
    "tutorial",
    "dailygift",
    "achievements",
    "marketplace",
    "habboclub",
    "levelprogression",
    "roombundlesales",
    "bonusbag",
    "donation",
    "surprise",
    "snowstorm",
    "games",
    "wiredchest",
    "agency",
  ];
  constructor(controller, windowManagerComponent) {
    this._controller = controller;
    let content = controller.assets?.getAssetByName("vault_view_xml")?.content ?? null;
    this._window = content != null ? windowManagerComponent.buildFromXML(content) : null;
    if (this._window == null) return;
    this._window.procedure = this.windowProcedure;
    this._window.center();
    let childByName = this._window.findChildByName("scrolling_earnings_list");
    if (childByName == null) return;
    let childByName2 = childByName.findChildByName("snowstorm_container");
    let childByName3 = childByName.findChildByName("games_container");
    let c = childByName.findChildByName("agency_container");
    let f = childByName.findChildByName("wiredchest_container");
    if (!controller.getBoolean("games_icon_enabled") && childByName2 != null) {
      childByName2.visible = false;
    }
    if (!controller.getBoolean("wired.game_earnings")) {
      if (childByName3 != null) {
        childByName3.visible = false;
      }
      if (c != null) {
        c.visible = false;
      }
    }
    if (f != null) {
      f.visible = false;
    }
  }
  onIncomeRewardClaimResponse(e, t) {
    if (!t) {
      if (e !== EarningsView.INVALID_CATEGORY_INDEX) {
        this.setElementEnabled(`${this._rewardCategories[e]}_claim_button`, true);
      } else {
        this.setElementEnabled("claim_all_btn", true);
      }
      return;
    }
    if (e === EarningsView.INVALID_CATEGORY_INDEX) {
      for (let i = 0; i < this._rewardCategories.length; i++) {
        this.updateRewardsForCategory(i, 0, 0);
        this.setElementEnabled(`${this._rewardCategories[i]}_claim_button`, false);
      }
      return;
    }
    this.updateRewardsForCategory(e, 0, 0);
  }
  onIncomeRewardDataReceived(event) {
    let t = [];
    for (let a of EarningsView.getDistinctRewardCategories(event)) {
      let s = 0;
      let o = 0;
      let d = 0;
      for (let c of event)
        if (a === c.rewardCategory) {
          if (c.rewardType === 0) {
            s += c.amount;
          }
          if (c.rewardType === 1) {
            o += c.amount;
          }
          if (c.productCode != null && c.productCode.length > 0) {
            d++;
          }
        }
      this.updateRewardsForCategory(a, o, s, d);
      if (o > 0 || s > 0 || d > 0) {
        t.push(this._rewardCategories[a]);
      }
    }
    let r = false;
    for (let a of this._rewardCategories) {
      let s = t.indexOf(a) >= 0;
      if (s && a === "wiredchest") {
        let childByName = this._window?.findChildByName("wiredchest_container");
        if (childByName != null) {
          childByName.visible = true;
        }
      }
      if (s) {
        r = true;
      }
      this.setElementEnabled(`${a}_claim_button`, s);
    }
    this.setElementEnabled("claim_all_btn", r);
  }
  dispose() {
    this._window?.dispose();
    this._window = null;
    this._controller = null;
  }
  get disposed() {
    return this._controller == null;
  }
  static getDistinctRewardCategories(e) {
    let t = [];
    for (let r of e)
      if (t.indexOf(r.rewardCategory) === -1) {
        t.push(r.rewardCategory);
      }
    return t;
  }
  getTotalDucketsToClaim() {
    let e = 0;
    for (let i = 0; i < this._rewardCategories.length; i++) e += this.ducketValueForCategory(i);
    return e;
  }
  ducketValueForCategory(e) {
    if (e === EarningsView.INVALID_CATEGORY_INDEX) return this.getTotalDucketsToClaim();
    let t = this._rewardCategories[e];
    let childByName = this._window?.findChildByName(`${t}DucketValue`);
    return (childByName != null && Number.parseInt(childByName.caption || "0", 10)) || 0;
  }
  updateRewardsForCategory(e, t, r, a = 0) {
    let s = this._rewardCategories[e];
    let childByName = this._window?.findChildByName(`${s}CreditValue`);
    let childByName2 = this._window?.findChildByName(`${s}DucketValue`);
    if (childByName != null) {
      childByName.caption = String(t);
    }
    if (childByName2 != null) {
      childByName2.caption = String(r);
    }
    if (a > 0) {
      let childByName = this._window?.findChildByName(`${s}ProductValue`);
      if (childByName != null) {
        childByName.caption = String(a);
      }
    }
  }
  setElementEnabled(e, t) {
    let childByName = this._window?.findChildByName(e);
    if (childByName != null) {
      if (t) {
        childByName.enable();
      } else {
        childByName.disable();
      }
    }
  }
  windowProcedure = __name((e, t) => {
    if (e.type !== WindowMouseEvent.CLICK) return;
    let r = false;
    let a = 0;
    switch (t.name) {
      case "vaultWithdraw_button":
      case "vaultWithdrawAll_button":
        this._controller?.withdrawVaultCredits();
        return;
      case "vaultOpenShop_button":
        this._controller?.openCatalogue();
        return;
      case "header_button_close":
        this.dispose();
        return;
      case "dailygift_claim_button":
        r = true;
        a = 1;
        break;
      case "achievements_claim_button":
        r = true;
        a = 2;
        break;
      case "marketplace_claim_button":
        r = true;
        a = 3;
        break;
      case "habboclub_claim_button":
        r = true;
        a = 4;
        break;
      case "levelprogression_claim_button":
        r = true;
        a = 5;
        break;
      case "bonusbag_claim_button":
        r = true;
        a = 7;
        break;
      case "donation_claim_button":
        r = true;
        a = 8;
        break;
      case "surprise_claim_button":
        r = true;
        a = 9;
        break;
      case "snowstorm_claim_button":
        r = true;
        a = 10;
        break;
      case "games_claim_button":
        r = true;
        a = 11;
        break;
      case "wiredchest_claim_button":
        r = true;
        a = 12;
        break;
      case "agency_claim_button":
        r = true;
        a = 13;
        break;
      case "claim_all_btn":
        r = true;
        a = EarningsView.INVALID_CATEGORY_INDEX;
        break;
    }
    if (!r || this._controller == null) return;
    let s = this.ducketValueForCategory(a);
    let activityPointsForType =
      this._controller.catalog?.getPurse().getActivityPointsForType(ActivityPointTypeEnum.DUCKET) ?? 0;
    let integer = this._controller.getInteger("duckets.soft_limit", Number.MAX_SAFE_INTEGER);
    if (s > 0 && s + activityPointsForType > integer) {
      this._controller.windowManager?.confirm("${generic.alert.title}", "${earning.exceeding_limit}", 0, (c, f) => {
        c.dispose();
        if (f.type === WindowEvent.WINDOW_EVENT_OK) {
          this.performClaim(t.name, a);
        }
      });
      return;
    }
    this.performClaim(t.name, a);
  }, "windowProcedure");
  performClaim(e, t) {
    if (!(this._window == null || this._controller == null)) {
      this.setElementEnabled(e, false);
      this._controller.claimReward(t);
    }
  }
};
