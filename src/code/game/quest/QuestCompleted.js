var QuestCompleted = class QuestCompleted {
  constructor(questEngine) {
    this._questEngine = questEngine;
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
  onQuest(questMessageData) {
    this.close();
  }
  onQuestCancelled() {
    this.close();
  }
  onQuestCompleted(questMessageData, t) {
    if (t) {
      this.prepare(questMessageData);
      this._msecsUntilShown = QuestCompleted.SHOW_DELAY_IN_MSECS;
    }
  }
  prepare(quest) {
    if (this._questEngine == null) return;
    this._quest = quest;
    if (this._window == null) {
      this._window = this._questEngine.getXmlWindow("QuestCompletedDialog");
      if (this._window == null) return;
      let childByTag = this._window.findChildByTag("close");
      let childByName = this._window.findChildByName("next_quest_button");
      let childByName2 = this._window.findChildByName("more_quests_button");
      let childByName3 = this._window.findChildByName("catalog_link_region");
      if (childByTag != null) {
        childByTag.procedure = (...w) => this.onNextQuest(w[0], w[1]);
      }
      if (childByName != null) {
        childByName.procedure = (...w) => this.onNextQuest(w[0], w[1]);
      }
      if (childByName2 != null) {
        childByName2.procedure = (...w) => this.onMoreQuests(w[0], w[1]);
      }
      if (childByName3 != null) {
        childByName3.procedure = (...w) => this.onCatalogLink(w[0], w[1]);
      }
      this._twinkleAnimation = this._questEngine.getTwinkleAnimation(this._window);
    }
    let childByName = this._window.findChildByName("catalog_link_txt");
    let childByName2 = this._window.findChildByName("reward_txt");
    let childByName3 = this._window.findChildByName("congrats_txt");
    let s = this._window.findChildByName("more_quests_button");
    let o = this._window.findChildByName("campaign_reward_icon");
    let d = this._window.findChildByName("catalog_link_region");
    let c = this._window.findChildByName("next_quest_button");
    let f = this._window.findChildByName("reward_icon");
    let l = this._window.findChildByName("campaign_pic_bitmap");
    if (childByName != null && this._questEngine.catalog != null) {
      childByName.caption = this._questEngine.localization.getLocalizationWithParams(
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
    if (childByName2 != null) {
      childByName2.caption = this._questEngine.localization.getLocalization(b, b);
      childByName2.visible = this._quest.activityPointType >= 0 && this._quest.rewardCurrencyAmount > 0;
    }
    this._window.visible = false;
    if (childByName3 != null) {
      childByName3.caption = this._questEngine.localization.getLocalization(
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
    this._questEngine.setupCampaignImage(this._window, quest, this._quest.lastQuestInCampaign);
    let _ = this._window.findChildByName("desc_txt");
    if (_ != null) {
      let height = _.height;
      this.setDesc(`${this._quest.getQuestLocalizationKey()}.completed`);
      _.height = Math.max(QuestCompleted.MIN_DESC_HEIGHT, _.textHeight + QuestCompleted.TEXT_HEIGHT_SPACING);
      this._window.height += _.height - height;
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
  onNextQuest(windowEvent, windowModel) {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._questEngine == null)) {
      if (this._window != null) {
        this._window.visible = false;
      }
      this._questEngine.questController.questDetails.openForNextQuest = this._questEngine.getBoolean(
        "questing.showDetailsForNextQuest",
      );
      this._questEngine.send(new OpenQuestTrackerMessageComposer());
    }
  }
  onMoreQuests(windowEvent, windowModel) {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._questEngine == null)) {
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
    let childByName = this._window.findChildByName("desc_txt");
    if (childByName != null) {
      childByName.caption = this._questEngine.localization.getLocalization(e, e);
    }
  }
  onCatalogLink(windowEvent, windowModel = null) {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._questEngine == null || this._quest == null)) {
      this._questEngine.openCatalog(this._quest);
    }
  }
};
