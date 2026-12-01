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
  constructor(e) {
    this._habboTalent = e;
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
  showWindow(e, t, r, a) {
    this.closeWindow();
    this._track = e;
    this._window = this._habboTalent?.getXmlWindow("level_up");
    if (this._window == null) return;
    this._window.center();
    this._window.procedure = (_, u) => {
      this.onWindowEvent(_, u);
    };
    let s = this._window.findChildByName("level_decoration");
    if (s != null) {
      s.assetUri = "${image.library.url}talent/" + e + "_levelup_" + t + ".png";
    }
    let o = this._window.findChildByName("level_up_message");
    let d = this._window.findChildByName("level_title");
    let c = this._window.findChildByName("level_description");
    if (o != null) {
      o.caption = "${talent.track." + e + ".levelup.message}";
    }
    if (d != null) {
      d.caption = "${talent.track." + e + ".level." + t + ".title}";
    }
    if (c != null) {
      c.caption = "${talent.track." + e + ".level." + t + ".description}";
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
      let u = this.createRewardPerk(_);
      if (u != null) {
        f.addListItem(u);
      }
      b = true;
    }
    for (let _ of a) {
      if (b && l != null) {
        f.addListItem(l.clone());
      }
      let u = this.createRewardProduct(_);
      if (u != null) {
        f.addListItem(u);
      }
      b = true;
    }
    if (f.numListItems < 1) {
      let _ = this._window.findChildByName("level_rewards");
      let u = this._window.findChildByName("level_up_layout");
      if (_ != null) {
        _.visible = false;
      }
      u?.arrangeListItems();
    }
  }
  onTalentLevelUp(e) {
    let t = ClassUtils.getParserAs(e, TalentLevelUpMessageParser);
    if (t != null) {
      if (!(t.level === 1 && t.talentTrackName === TalentEnum.HELPER && this._habboTalent?.citizenshipEnabled)) {
        this.showWindow(t.talentTrackName ?? "", t.level, t.rewardPerks ?? [], t.rewardProducts ?? []);
      }
    }
  }
  createRewardPerk(e) {
    let t = this._rewardPerkTemplate?.clone();
    if (t == null) return null;
    let r = t.findChildByName("perk_image");
    let a = t.findChildByName("perk_name");
    if (r?.widget != null) {
      r.widget.badgeId = e.perkId;
    }
    if (a != null) {
      a.caption = "${perk." + e.perkId + ".name}";
    }
    return t;
  }
  createRewardProduct(e) {
    let t = null;
    if (e.vipDays === 0) {
      t = this._rewardProductTemplate?.clone() ?? null;
      let r = t;
      if (r != null) {
        r.assetUri =
          "${image.library.url}talent/reward_product_" +
          (e.productCode ?? "").toLowerCase().replaceAll(" ", "_") +
          ".png";
      }
    } else {
      t = this._rewardVipTemplate?.clone() ?? null;
      let a = t?.findChildByName("vip_length");
      if (a != null) {
        a.caption =
          this._habboTalent?.localizationManager?.getLocalizationWithParams(
            "catalog.vip.item.header.days",
            "",
            "num_days",
            String(e.vipDays),
          ) ?? "";
      }
    }
    return t;
  }
  closeWindow() {
    this._window?.dispose();
    this._window = null;
  }
  onWindowEvent(e, t) {
    if (!(this._window == null || this._window.disposed || e.type !== WindowMouseEvent.CLICK))
      switch (t.name) {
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
