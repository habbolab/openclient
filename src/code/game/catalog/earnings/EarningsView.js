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
  constructor(e, t) {
    this._controller = e;
    let a = e.assets?.getAssetByName("vault_view_xml")?.content ?? null;
    this._window = a != null ? t.buildFromXML(a) : null;
    if (this._window == null) return;
    this._window.procedure = this.windowProcedure;
    this._window.center();
    let s = this._window.findChildByName("scrolling_earnings_list");
    if (s == null) return;
    let o = s.findChildByName("snowstorm_container");
    let d = s.findChildByName("games_container");
    let c = s.findChildByName("agency_container");
    let f = s.findChildByName("wiredchest_container");
    if (!e.getBoolean("games_icon_enabled") && o != null) {
      o.visible = false;
    }
    if (!e.getBoolean("wired.game_earnings")) {
      if (d != null) {
        d.visible = false;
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
      for (let r = 0; r < this._rewardCategories.length; r++) {
        this.updateRewardsForCategory(r, 0, 0);
        this.setElementEnabled(`${this._rewardCategories[r]}_claim_button`, false);
      }
      return;
    }
    this.updateRewardsForCategory(e, 0, 0);
  }
  onIncomeRewardDataReceived(e) {
    let t = [];
    for (let a of EarningsView.getDistinctRewardCategories(e)) {
      let s = 0;
      let o = 0;
      let d = 0;
      for (let c of e)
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
        let o = this._window?.findChildByName("wiredchest_container");
        if (o != null) {
          o.visible = true;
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
    for (let t = 0; t < this._rewardCategories.length; t++) e += this.ducketValueForCategory(t);
    return e;
  }
  ducketValueForCategory(e) {
    if (e === EarningsView.INVALID_CATEGORY_INDEX) return this.getTotalDucketsToClaim();
    let t = this._rewardCategories[e];
    let r = this._window?.findChildByName(`${t}DucketValue`);
    return (r != null && Number.parseInt(r.caption || "0", 10)) || 0;
  }
  updateRewardsForCategory(e, t, r, a = 0) {
    let s = this._rewardCategories[e];
    let o = this._window?.findChildByName(`${s}CreditValue`);
    let d = this._window?.findChildByName(`${s}DucketValue`);
    if (o != null) {
      o.caption = String(t);
    }
    if (d != null) {
      d.caption = String(r);
    }
    if (a > 0) {
      let c = this._window?.findChildByName(`${s}ProductValue`);
      if (c != null) {
        c.caption = String(a);
      }
    }
  }
  setElementEnabled(e, t) {
    let r = this._window?.findChildByName(e);
    if (r != null) {
      if (t) {
        r.enable();
      } else {
        r.disable();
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
    let o = this._controller.catalog?.getPurse().getActivityPointsForType(ActivityPointTypeEnum.DUCKET) ?? 0;
    let d = this._controller.getInteger("duckets.soft_limit", Number.MAX_SAFE_INTEGER);
    if (s > 0 && s + o > d) {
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
