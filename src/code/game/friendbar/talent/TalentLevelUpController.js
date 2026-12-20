var TalentLevelUpController = class {
  static {
    __name(this, "TalentLevelUpController");
  }
  _habboTalent;
  _disposed = false;
  _window = null;
  _track = "";
  _rewardProductTemplate = null;
  _rewardVipTemplate = null;
  _rewardPerkTemplate = null;
  constructor(habboTalent) {
    this._habboTalent = habboTalent;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._rewardPerkTemplate?.dispose();
      this._rewardPerkTemplate = null;
      this._rewardProductTemplate?.dispose();
      this._rewardProductTemplate = null;
      this._rewardVipTemplate?.dispose();
      this._rewardVipTemplate = null;
      this.closeWindow();
      this._habboTalent = null;
      this._disposed = true;
    }
  }
  initialize() {
    this._habboTalent?.communicationManager?.addHabboConnectionMessageEvent(
      new TalentLevelUpMessageEvent((messageEvent) => {
        this.onTalentLevelUp(messageEvent);
      }),
    );
  }
  showWindow(track, level, rewardPerks, rewardProducts) {
    this.closeWindow();
    this._track = track;
    this._window = this._habboTalent?.getXmlWindow("level_up");
    if (this._window == null) return;
    this._window.center();
    this._window.procedure = (windowEvent, windowModel) => {
      this.onWindowEvent(windowEvent, windowModel);
    };
    let levelDecoration = this._window.findChildByName("level_decoration");
    if (levelDecoration != null) {
      levelDecoration.assetUri = "${image.library.url}talent/" + track + "_levelup_" + level + ".png";
    }
    let levelUpMessage = this._window.findChildByName("level_up_message");
    let levelTitle = this._window.findChildByName("level_title");
    let levelDescription = this._window.findChildByName("level_description");
    if (levelUpMessage != null) {
      levelUpMessage.caption = "${talent.track." + track + ".levelup.message}";
    }
    if (levelTitle != null) {
      levelTitle.caption = "${talent.track." + track + ".level." + level + ".title}";
    }
    if (levelDescription != null) {
      levelDescription.caption = "${talent.track." + track + ".level." + level + ".description}";
    }
    let rewardList = this._window.findChildByName("reward_list");
    if (rewardList == null) return;
    let plusTemplate = rewardList.removeListItem(rewardList.getListItemByName("plus_template"));
    this._rewardProductTemplate = rewardList.removeListItem(rewardList.getListItemByName("reward_product_template"));
    this._rewardVipTemplate = rewardList.removeListItem(rewardList.getListItemByName("reward_vip_template"));
    this._rewardPerkTemplate = rewardList.removeListItem(rewardList.getListItemByName("reward_perk_template"));
    let hasReward = false;
    for (let perk of rewardPerks) {
      if (hasReward && plusTemplate != null) {
        rewardList.addListItem(plusTemplate.clone());
      }
      let rewardPerk = this.createRewardPerk(perk);
      if (rewardPerk != null) {
        rewardList.addListItem(rewardPerk);
      }
      hasReward = true;
    }
    for (let product of rewardProducts) {
      if (hasReward && plusTemplate != null) {
        rewardList.addListItem(plusTemplate.clone());
      }
      let rewardProduct = this.createRewardProduct(product);
      if (rewardProduct != null) {
        rewardList.addListItem(rewardProduct);
      }
      hasReward = true;
    }
    if (rewardList.numListItems < 1) {
      let levelRewards = this._window.findChildByName("level_rewards");
      let levelUpLayout = this._window.findChildByName("level_up_layout");
      if (levelRewards != null) {
        levelRewards.visible = false;
      }
      levelUpLayout?.arrangeListItems();
    }
  }
  onTalentLevelUp(talentLevelUpMessageEvent) {
    let parser = ClassUtils.getParserAs(talentLevelUpMessageEvent, TalentLevelUpMessageParser);
    if (parser != null) {
      if (!(
        parser.level === 1 &&
        parser.talentTrackName === TalentEnum.HELPER &&
        this._habboTalent?.citizenshipEnabled
      )) {
        this.showWindow(
          parser.talentTrackName ?? "",
          parser.level,
          parser.rewardPerks ?? [],
          parser.rewardProducts ?? [],
        );
      }
    }
  }
  createRewardPerk(talentTrackRewardPerk) {
    let perkItem = this._rewardPerkTemplate?.clone();
    if (perkItem == null) return null;
    let perkImage = perkItem.findChildByName("perk_image");
    let perkName = perkItem.findChildByName("perk_name");
    if (perkImage?.widget != null) {
      perkImage.widget.badgeId = talentTrackRewardPerk.perkId;
    }
    if (perkName != null) {
      perkName.caption = "${perk." + talentTrackRewardPerk.perkId + ".name}";
    }
    return perkItem;
  }
  createRewardProduct(talentTrackRewardProduct) {
    let rewardItem = null;
    if (talentTrackRewardProduct.vipDays === 0) {
      rewardItem = this._rewardProductTemplate?.clone() ?? null;
      let productItem = rewardItem;
      if (productItem != null) {
        productItem.assetUri =
          "${image.library.url}talent/reward_product_" +
          (talentTrackRewardProduct.productCode ?? "").toLowerCase().replaceAll(" ", "_") +
          ".png";
      }
    } else {
      rewardItem = this._rewardVipTemplate?.clone() ?? null;
      let vipLength = rewardItem?.findChildByName("vip_length");
      if (vipLength != null) {
        vipLength.caption =
          this._habboTalent?.localizationManager?.getLocalizationWithParams(
            "catalog.vip.item.header.days",
            "",
            "num_days",
            String(talentTrackRewardProduct.vipDays),
          ) ?? "";
      }
    }
    return rewardItem;
  }
  closeWindow() {
    this._window?.dispose();
    this._window = null;
  }
  onWindowEvent(windowEvent, windowModel) {
    if (!(this._window == null || this._window.disposed || windowEvent.type !== WindowMouseEvent.CLICK))
      switch (windowModel.name) {
        case "header_button_close":
        case "close_button":
          this.closeWindow();
          break;
        case "talent_button":
          this.closeWindow();
          this._habboTalent?.tracking?.trackTalentTrackOpen(this._track, "levelup");
          this._habboTalent?.send(new GetTalentTrackMessageComposer(this._track));
          break;
      }
  }
};
