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
    let scrollingEarningsList = this._window.findChildByName("scrolling_earnings_list");
    if (scrollingEarningsList == null) return;
    let snowstormContainer = scrollingEarningsList.findChildByName("snowstorm_container");
    let gamesContainer = scrollingEarningsList.findChildByName("games_container");
    let agencyContainer = scrollingEarningsList.findChildByName("agency_container");
    let wiredChestContainer = scrollingEarningsList.findChildByName("wiredchest_container");
    if (!controller.getBoolean("games_icon_enabled") && snowstormContainer != null) {
      snowstormContainer.visible = false;
    }
    if (!controller.getBoolean("wired.game_earnings")) {
      if (gamesContainer != null) {
        gamesContainer.visible = false;
      }
      if (agencyContainer != null) {
        agencyContainer.visible = false;
      }
    }
    if (wiredChestContainer != null) {
      wiredChestContainer.visible = false;
    }
  }
  onIncomeRewardClaimResponse(rewardCategory, success) {
    if (!success) {
      if (rewardCategory !== EarningsView.INVALID_CATEGORY_INDEX) {
        this.setElementEnabled(`${this._rewardCategories[rewardCategory]}_claim_button`, true);
      } else {
        this.setElementEnabled("claim_all_btn", true);
      }
      return;
    }
    if (rewardCategory === EarningsView.INVALID_CATEGORY_INDEX) {
      for (let i = 0; i < this._rewardCategories.length; i++) {
        this.updateRewardsForCategory(i, 0, 0);
        this.setElementEnabled(`${this._rewardCategories[i]}_claim_button`, false);
      }
      return;
    }
    this.updateRewardsForCategory(rewardCategory, 0, 0);
  }
  onIncomeRewardDataReceived(event) {
    let categoriesWithRewards = [];
    for (let rewardCategory of EarningsView.getDistinctRewardCategories(event)) {
      let ducketsTotal = 0;
      let creditsTotal = 0;
      let productCount = 0;
      for (let reward of event)
        if (rewardCategory === reward.rewardCategory) {
          if (reward.rewardType === 0) {
            ducketsTotal += reward.amount;
          }
          if (reward.rewardType === 1) {
            creditsTotal += reward.amount;
          }
          if (reward.productCode != null && reward.productCode.length > 0) {
            productCount++;
          }
        }
      this.updateRewardsForCategory(rewardCategory, creditsTotal, ducketsTotal, productCount);
      if (creditsTotal > 0 || ducketsTotal > 0 || productCount > 0) {
        categoriesWithRewards.push(this._rewardCategories[rewardCategory]);
      }
    }
    let anyClaimable = false;
    for (let categoryName of this._rewardCategories) {
      let hasRewards = categoriesWithRewards.indexOf(categoryName) >= 0;
      if (hasRewards && categoryName === "wiredchest") {
        let wiredchestContainer = this._window?.findChildByName("wiredchest_container");
        if (wiredchestContainer != null) {
          wiredchestContainer.visible = true;
        }
      }
      if (hasRewards) {
        anyClaimable = true;
      }
      this.setElementEnabled(`${categoryName}_claim_button`, hasRewards);
    }
    this.setElementEnabled("claim_all_btn", anyClaimable);
  }
  dispose() {
    this._window?.dispose();
    this._window = null;
    this._controller = null;
  }
  get disposed() {
    return this._controller == null;
  }
  static getDistinctRewardCategories(rewards) {
    let categories = [];
    for (let reward of rewards)
      if (categories.indexOf(reward.rewardCategory) === -1) {
        categories.push(reward.rewardCategory);
      }
    return categories;
  }
  getTotalDucketsToClaim() {
    let total = 0;
    for (let i = 0; i < this._rewardCategories.length; i++) total += this.ducketValueForCategory(i);
    return total;
  }
  ducketValueForCategory(rewardCategory) {
    if (rewardCategory === EarningsView.INVALID_CATEGORY_INDEX) return this.getTotalDucketsToClaim();
    let categoryName = this._rewardCategories[rewardCategory];
    let ducketValueElement = this._window?.findChildByName(`${categoryName}DucketValue`);
    return (ducketValueElement != null && Number.parseInt(ducketValueElement.caption || "0", 10)) || 0;
  }
  updateRewardsForCategory(rewardCategory, credits, duckets, productCount = 0) {
    let categoryName = this._rewardCategories[rewardCategory];
    let creditValueElement = this._window?.findChildByName(`${categoryName}CreditValue`);
    let ducketValueElement = this._window?.findChildByName(`${categoryName}DucketValue`);
    if (creditValueElement != null) {
      creditValueElement.caption = String(credits);
    }
    if (ducketValueElement != null) {
      ducketValueElement.caption = String(duckets);
    }
    if (productCount > 0) {
      let productValueElement = this._window?.findChildByName(`${categoryName}ProductValue`);
      if (productValueElement != null) {
        productValueElement.caption = String(productCount);
      }
    }
  }
  setElementEnabled(elementName, enabled) {
    let element = this._window?.findChildByName(elementName);
    if (element != null) {
      if (enabled) {
        element.enable();
      } else {
        element.disable();
      }
    }
  }
  windowProcedure = __name((event, window) => {
    if (event.type !== WindowMouseEvent.CLICK) return;
    let claimable = false;
    let rewardCategory = 0;
    switch (window.name) {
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
        claimable = true;
        rewardCategory = 1;
        break;
      case "achievements_claim_button":
        claimable = true;
        rewardCategory = 2;
        break;
      case "marketplace_claim_button":
        claimable = true;
        rewardCategory = 3;
        break;
      case "habboclub_claim_button":
        claimable = true;
        rewardCategory = 4;
        break;
      case "levelprogression_claim_button":
        claimable = true;
        rewardCategory = 5;
        break;
      case "bonusbag_claim_button":
        claimable = true;
        rewardCategory = 7;
        break;
      case "donation_claim_button":
        claimable = true;
        rewardCategory = 8;
        break;
      case "surprise_claim_button":
        claimable = true;
        rewardCategory = 9;
        break;
      case "snowstorm_claim_button":
        claimable = true;
        rewardCategory = 10;
        break;
      case "games_claim_button":
        claimable = true;
        rewardCategory = 11;
        break;
      case "wiredchest_claim_button":
        claimable = true;
        rewardCategory = 12;
        break;
      case "agency_claim_button":
        claimable = true;
        rewardCategory = 13;
        break;
      case "claim_all_btn":
        claimable = true;
        rewardCategory = EarningsView.INVALID_CATEGORY_INDEX;
        break;
    }
    if (!claimable || this._controller == null) return;
    let ducketValue = this.ducketValueForCategory(rewardCategory);
    let activityPointsForType =
      this._controller.catalog?.getPurse().getActivityPointsForType(ActivityPointTypeEnum.DUCKET) ?? 0;
    let integer = this._controller.getInteger("duckets.soft_limit", Number.MAX_SAFE_INTEGER);
    if (ducketValue > 0 && ducketValue + activityPointsForType > integer) {
      this._controller.windowManager?.confirm(
        "${generic.alert.title}",
        "${earning.exceeding_limit}",
        0,
        (confirmWindow, confirmEvent) => {
          confirmWindow.dispose();
          if (confirmEvent.type === WindowEvent.WINDOW_EVENT_OK) {
            this.performClaim(window.name, rewardCategory);
          }
        },
      );
      return;
    }
    this.performClaim(window.name, rewardCategory);
  }, "windowProcedure");
  performClaim(elementName, rewardCategory) {
    if (!(this._window == null || this._controller == null)) {
      this.setElementEnabled(elementName, false);
      this._controller.claimReward(rewardCategory);
    }
  }
};
