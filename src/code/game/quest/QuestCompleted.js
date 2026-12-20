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
  onQuestCompleted(questMessageData, showDialog) {
    if (showDialog) {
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
      let close = this._window.findChildByTag("close");
      let nextQuestButton = this._window.findChildByName("next_quest_button");
      let moreQuestsButton = this._window.findChildByName("more_quests_button");
      let catalogLinkRegion = this._window.findChildByName("catalog_link_region");
      if (close != null) {
        close.procedure = (...args) => this.onNextQuest(args[0], args[1]);
      }
      if (nextQuestButton != null) {
        nextQuestButton.procedure = (...args) => this.onNextQuest(args[0], args[1]);
      }
      if (moreQuestsButton != null) {
        moreQuestsButton.procedure = (...args) => this.onMoreQuests(args[0], args[1]);
      }
      if (catalogLinkRegion != null) {
        catalogLinkRegion.procedure = (...args) => this.onCatalogLink(args[0], args[1]);
      }
      this._twinkleAnimation = this._questEngine.getTwinkleAnimation(this._window);
    }
    let catalogLinkText = this._window.findChildByName("catalog_link_txt");
    let rewardText = this._window.findChildByName("reward_txt");
    let congratsText = this._window.findChildByName("congrats_txt");
    let moreQuestsButton = this._window.findChildByName("more_quests_button");
    let campaignRewardIcon = this._window.findChildByName("campaign_reward_icon");
    let catalogLinkRegion = this._window.findChildByName("catalog_link_region");
    let nextQuestButton = this._window.findChildByName("next_quest_button");
    let rewardIcon = this._window.findChildByName("reward_icon");
    let campaignPicBitmap = this._window.findChildByName("campaign_pic_bitmap");
    if (catalogLinkText != null && this._questEngine.catalog != null) {
      catalogLinkText.caption = this._questEngine.localization.getLocalizationWithParams(
        "quests.completed.cataloglink",
        "",
        "currencyname",
        this._questEngine.catalog.getActivityPointName(this._quest.activityPointType),
      );
    }
    let rewardKey = "quests.completed.reward";
    if (this._questEngine.catalog != null) {
      this._questEngine.localization.registerParameter(
        rewardKey,
        "amount",
        this._quest.rewardCurrencyAmount.toString(),
      );
      this._questEngine.localization.registerParameter(
        rewardKey,
        "currencyname",
        this._questEngine.catalog.getActivityPointName(this._quest.activityPointType),
      );
    }
    if (rewardText != null) {
      rewardText.caption = this._questEngine.localization.getLocalization(rewardKey, rewardKey);
      rewardText.visible = this._quest.activityPointType >= 0 && this._quest.rewardCurrencyAmount > 0;
    }
    this._window.visible = false;
    if (congratsText != null) {
      congratsText.caption = this._questEngine.localization.getLocalization(
        this._quest.lastQuestInCampaign ? "quests.completed.campaign.caption" : "quests.completed.quest.caption",
      );
    }
    if (moreQuestsButton != null) {
      moreQuestsButton.visible = this._quest.lastQuestInCampaign;
    }
    if (campaignRewardIcon != null) {
      campaignRewardIcon.visible = this._quest.lastQuestInCampaign;
    }
    if (catalogLinkRegion != null) {
      catalogLinkRegion.visible = !this._quest.lastQuestInCampaign && this._quest.rewardCurrencyAmount > 0;
    }
    if (nextQuestButton != null) {
      nextQuestButton.visible = !this._quest.lastQuestInCampaign;
    }
    if (rewardIcon != null) {
      rewardIcon.visible = !this._quest.lastQuestInCampaign;
    }
    if (campaignPicBitmap != null) {
      campaignPicBitmap.visible = this._quest.lastQuestInCampaign;
    }
    this.setWindowTitle(
      this._quest.lastQuestInCampaign ? "quests.completed.campaign.title" : "quests.completed.quest.title",
    );
    this._questEngine.setupCampaignImage(this._window, quest, this._quest.lastQuestInCampaign);
    let descText = this._window.findChildByName("desc_txt");
    if (descText != null) {
      let height = descText.height;
      this.setDesc(`${this._quest.getQuestLocalizationKey()}.completed`);
      descText.height = Math.max(
        QuestCompleted.MIN_DESC_HEIGHT,
        descText.textHeight + QuestCompleted.TEXT_HEIGHT_SPACING,
      );
      this._window.height += descText.height - height;
    }
  }
  update(deltaMs) {
    if (this._window != null && this._msecsUntilShown > 0) {
      this._msecsUntilShown -= deltaMs;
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
    this._twinkleAnimation?.update(deltaMs);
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
  setWindowTitle(titleKey) {
    if (!(this._questEngine == null || this._window == null || this._quest == null)) {
      this._questEngine.localization.registerParameter(
        titleKey,
        "category",
        this._questEngine.getCampaignName(this._quest),
      );
      this._window.caption = this._questEngine.localization.getLocalization(titleKey, titleKey);
    }
  }
  setDesc(descKey) {
    if (this._questEngine == null || this._window == null) return;
    let descriptionText = this._window.findChildByName("desc_txt");
    if (descriptionText != null) {
      descriptionText.caption = this._questEngine.localization.getLocalization(descKey, descKey);
    }
  }
  onCatalogLink(windowEvent, windowModel = null) {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._questEngine == null || this._quest == null)) {
      this._questEngine.openCatalog(this._quest);
    }
  }
};
