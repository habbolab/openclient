var QuestCompleted = class QuestCompleted {
  constructor(e) {
    this._questEngine = e;
  }
  static {
    __name(this, "QuestCompleted");
  }
  static SHOW_DELAY_IN_MSECS = 2e3;
  static TEXT_HEIGHT_SPACING = 5;
  static MIN_DESC_HEIGHT = 31;
  _msecsUntilShown = 0;
  _quest = null;
  _twinkleAnimation = null;
  _window = null;
  dispose() {
    this._questEngine = null;
    this._quest = null;
    this._window?.dispose();
    this._window = null;
    this._twinkleAnimation?.dispose();
    this._twinkleAnimation = null;
  }
  get disposed() {
    return this._questEngine == null;
  }
  onQuest(e) {
    this.close();
  }
  onQuestCancelled() {
    this.close();
  }
  onQuestCompleted(e, t) {
    if (t) {
      this.prepare(e);
      this._msecsUntilShown = QuestCompleted.SHOW_DELAY_IN_MSECS;
    }
  }
  prepare(e) {
    if (this._questEngine == null) return;
    this._quest = e;
    if (this._window == null) {
      this._window = this._questEngine.getXmlWindow("QuestCompletedDialog");
      if (this._window == null) return;
      let u = this._window.findChildByTag("close");
      let p = this._window.findChildByName("next_quest_button");
      let m = this._window.findChildByName("more_quests_button");
      let v = this._window.findChildByName("catalog_link_region");
      if (u != null) {
        u.procedure = (...w) => this.onNextQuest(w[0], w[1]);
      }
      if (p != null) {
        p.procedure = (...w) => this.onNextQuest(w[0], w[1]);
      }
      if (m != null) {
        m.procedure = (...w) => this.onMoreQuests(w[0], w[1]);
      }
      if (v != null) {
        v.procedure = (...w) => this.onCatalogLink(w[0], w[1]);
      }
      this._twinkleAnimation = this._questEngine.getTwinkleAnimation(this._window);
    }
    let t = this._window.findChildByName("catalog_link_txt");
    let r = this._window.findChildByName("reward_txt");
    let a = this._window.findChildByName("congrats_txt");
    let s = this._window.findChildByName("more_quests_button");
    let o = this._window.findChildByName("campaign_reward_icon");
    let d = this._window.findChildByName("catalog_link_region");
    let c = this._window.findChildByName("next_quest_button");
    let f = this._window.findChildByName("reward_icon");
    let l = this._window.findChildByName("campaign_pic_bitmap");
    if (t != null && this._questEngine.catalog != null) {
      t.caption = this._questEngine.localization.getLocalizationWithParams(
        "quests.completed.cataloglink",
        "",
        "currencyname",
        this._questEngine.catalog.getActivityPointName(this._quest.activityPointType),
      );
    }
    let b = "quests.completed.reward";
    if (this._questEngine.catalog != null) {
      this._questEngine.localization.registerParameter(b, "amount", this._quest.rewardCurrencyAmount.toString());
      this._questEngine.localization.registerParameter(
        b,
        "currencyname",
        this._questEngine.catalog.getActivityPointName(this._quest.activityPointType),
      );
    }
    if (r != null) {
      r.caption = this._questEngine.localization.getLocalization(b, b);
      r.visible = this._quest.activityPointType >= 0 && this._quest.rewardCurrencyAmount > 0;
    }
    this._window.visible = false;
    if (a != null) {
      a.caption = this._questEngine.localization.getLocalization(
        this._quest.lastQuestInCampaign ? "quests.completed.campaign.caption" : "quests.completed.quest.caption",
      );
    }
    if (s != null) {
      s.visible = this._quest.lastQuestInCampaign;
    }
    if (o != null) {
      o.visible = this._quest.lastQuestInCampaign;
    }
    if (d != null) {
      d.visible = !this._quest.lastQuestInCampaign && this._quest.rewardCurrencyAmount > 0;
    }
    if (c != null) {
      c.visible = !this._quest.lastQuestInCampaign;
    }
    if (f != null) {
      f.visible = !this._quest.lastQuestInCampaign;
    }
    if (l != null) {
      l.visible = this._quest.lastQuestInCampaign;
    }
    this.setWindowTitle(
      this._quest.lastQuestInCampaign ? "quests.completed.campaign.title" : "quests.completed.quest.title",
    );
    this._questEngine.setupCampaignImage(this._window, e, this._quest.lastQuestInCampaign);
    let _ = this._window.findChildByName("desc_txt");
    if (_ != null) {
      let u = _.height;
      this.setDesc(`${this._quest.getQuestLocalizationKey()}.completed`);
      _.height = Math.max(QuestCompleted.MIN_DESC_HEIGHT, _.textHeight + QuestCompleted.TEXT_HEIGHT_SPACING);
      this._window.height += _.height - u;
    }
  }
  update(e) {
    if (this._window != null && this._msecsUntilShown > 0) {
      this._msecsUntilShown -= e;
      if (this._msecsUntilShown < 1) {
        this._window.center();
        this._window.visible = true;
        this._window.activate();
        if (this._quest?.lastQuestInCampaign) {
          this._twinkleAnimation?.restart();
        } else {
          this._twinkleAnimation?.stop();
        }
      }
    }
    this._twinkleAnimation?.update(e);
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  onNextQuest(e, t) {
    if (!(e.type !== WindowMouseEvent.CLICK || this._questEngine == null)) {
      if (this._window != null) {
        this._window.visible = false;
      }
      this._questEngine.questController.questDetails.openForNextQuest = this._questEngine.getBoolean(
        "questing.showDetailsForNextQuest",
      );
      this._questEngine.send(new OpenQuestTrackerMessageComposer());
    }
  }
  onMoreQuests(e, t) {
    if (!(e.type !== WindowMouseEvent.CLICK || this._questEngine == null)) {
      if (this._window != null) {
        this._window.visible = false;
      }
      this._questEngine.questController.questsList.setOpenOnQuestsEvent();
      this._questEngine.send(new GetQuestsMessageComposer());
    }
  }
  setWindowTitle(e) {
    if (!(this._questEngine == null || this._window == null || this._quest == null)) {
      this._questEngine.localization.registerParameter(e, "category", this._questEngine.getCampaignName(this._quest));
      this._window.caption = this._questEngine.localization.getLocalization(e, e);
    }
  }
  setDesc(e) {
    if (this._questEngine == null || this._window == null) return;
    let t = this._window.findChildByName("desc_txt");
    if (t != null) {
      t.caption = this._questEngine.localization.getLocalization(e, e);
    }
  }
  onCatalogLink(e, t = null) {
    if (!(e.type !== WindowMouseEvent.CLICK || this._questEngine == null || this._quest == null)) {
      this._questEngine.openCatalog(this._quest);
    }
  }
};
