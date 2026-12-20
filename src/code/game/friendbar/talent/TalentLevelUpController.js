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
      new TalentLevelUpMessageEvent((e) => {
        this.onTalentLevelUp(e);
      }),
    );
  }
  showWindow(track, t, r, a) {
    this.closeWindow();
    this._track = track;
    this._window = this._habboTalent?.getXmlWindow("level_up");
    if (this._window == null) return;
    this._window.center();
    this._window.procedure = (_, u) => {
      this.onWindowEvent(_, u);
    };
    let childByName = this._window.findChildByName("level_decoration");
    if (childByName != null) {
      childByName.assetUri = "${image.library.url}talent/" + track + "_levelup_" + t + ".png";
    }
    let childByName2 = this._window.findChildByName("level_up_message");
    let childByName3 = this._window.findChildByName("level_title");
    let c = this._window.findChildByName("level_description");
    if (childByName2 != null) {
      childByName2.caption = "${talent.track." + track + ".levelup.message}";
    }
    if (childByName3 != null) {
      childByName3.caption = "${talent.track." + track + ".level." + t + ".title}";
    }
    if (c != null) {
      c.caption = "${talent.track." + track + ".level." + t + ".description}";
    }
    let f = this._window.findChildByName("reward_list");
    if (f == null) return;
    let l = f.removeListItem(f.getListItemByName("plus_template"));
    this._rewardProductTemplate = f.removeListItem(f.getListItemByName("reward_product_template"));
    this._rewardVipTemplate = f.removeListItem(f.getListItemByName("reward_vip_template"));
    this._rewardPerkTemplate = f.removeListItem(f.getListItemByName("reward_perk_template"));
    let b = false;
    for (let _ of r) {
      if (b && l != null) {
        f.addListItem(l.clone());
      }
      let rewardPerk = this.createRewardPerk(_);
      if (rewardPerk != null) {
        f.addListItem(rewardPerk);
      }
      b = true;
    }
    for (let _ of a) {
      if (b && l != null) {
        f.addListItem(l.clone());
      }
      let rewardProduct = this.createRewardProduct(_);
      if (rewardProduct != null) {
        f.addListItem(rewardProduct);
      }
      b = true;
    }
    if (f.numListItems < 1) {
      let childByName = this._window.findChildByName("level_rewards");
      let childByName2 = this._window.findChildByName("level_up_layout");
      if (childByName != null) {
        childByName.visible = false;
      }
      childByName2?.arrangeListItems();
    }
  }
  onTalentLevelUp(talentLevelUpMessageEvent) {
    let t = ClassUtils.getParserAs(talentLevelUpMessageEvent, TalentLevelUpMessageParser);
    if (t != null) {
      if (!(t.level === 1 && t.talentTrackName === TalentEnum.HELPER && this._habboTalent?.citizenshipEnabled)) {
        this.showWindow(t.talentTrackName ?? "", t.level, t.rewardPerks ?? [], t.rewardProducts ?? []);
      }
    }
  }
  createRewardPerk(talentTrackRewardPerk) {
    let t = this._rewardPerkTemplate?.clone();
    if (t == null) return null;
    let childByName = t.findChildByName("perk_image");
    let childByName2 = t.findChildByName("perk_name");
    if (childByName?.widget != null) {
      childByName.widget.badgeId = talentTrackRewardPerk.perkId;
    }
    if (childByName2 != null) {
      childByName2.caption = "${perk." + talentTrackRewardPerk.perkId + ".name}";
    }
    return t;
  }
  createRewardProduct(talentTrackRewardProduct) {
    let t = null;
    if (talentTrackRewardProduct.vipDays === 0) {
      t = this._rewardProductTemplate?.clone() ?? null;
      let r = t;
      if (r != null) {
        r.assetUri =
          "${image.library.url}talent/reward_product_" +
          (talentTrackRewardProduct.productCode ?? "").toLowerCase().replaceAll(" ", "_") +
          ".png";
      }
    } else {
      t = this._rewardVipTemplate?.clone() ?? null;
      let childByName = t?.findChildByName("vip_length");
      if (childByName != null) {
        childByName.caption =
          this._habboTalent?.localizationManager?.getLocalizationWithParams(
            "catalog.vip.item.header.days",
            "",
            "num_days",
            String(talentTrackRewardProduct.vipDays),
          ) ?? "";
      }
    }
    return t;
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
