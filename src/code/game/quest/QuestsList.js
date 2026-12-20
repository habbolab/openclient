var QuestsList = class QuestsList {
  constructor(questEngine) {
    this._questEngine = questEngine;
    this._questEngine?.events.addEventListener?.(QuestsListEvent.QUESTS, this.onQuestsEvent);
  }
  static {
    __name(this, "QuestsList");
  }
  static COL_SPACING = 5;
  static QUEST_LIST_SPACING = 10;
  static CANCEL_LINK_OFFSET_FROM_RIGHT = 10;
  static COMPLETION_TEXT_OFFSET_FROM_BOTTOM = 30;
  onQuestsEvent = __name((event) => this.handleQuestsEvent(event), "onQuestsEvent");
  _getHcBtn = null;
  _hasAcceptedQuest = false;
  _hcInfoText = null;
  _list = null;
  _msecsToRefresh = NextQuestTimer.REFRESH_PERIOD_IN_MSECS;
  _openOnQuestsEvent = false;
  _quests = [];
  _scrollV = null;
  _rejectNotificationPending = true;
  _windowToggle = null;
  _window = null;
  dispose() {
    if (this._questEngine != null) {
      this._questEngine.events.removeEventListener?.(QuestsListEvent.QUESTS, this.onQuestsEvent);
      this._questEngine = null;
    }
    this._window?.dispose();
    this._window = null;
    this._windowToggle?.dispose();
    this._windowToggle = null;
    this._list = null;
    this._scrollV = null;
    this._quests = [];
    this._hcInfoText = null;
    this._getHcBtn = null;
  }
  get disposed() {
    return this._questEngine == null;
  }
  isVisible() {
    return this._window?.visible === true;
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  onRoomExit() {
    this.close();
  }
  setOpenOnQuestsEvent() {
    this._openOnQuestsEvent = true;
  }
  onToolbarClick() {
    this.setOpenOnQuestsEvent();
    if (this._window == null) {
      this._questEngine?.requestQuests();
      return;
    }
    if (this._windowToggle == null || this._windowToggle.disposed) {
      this._windowToggle = new WindowToggle(
        this._window,
        this._window.desktop,
        () => this._questEngine?.requestQuests(),
        () => this.close(),
      );
    }
    this._windowToggle.toggle();
    this._rejectNotificationPending = false;
  }
  createListEntry(onAccept, onCancel) {
    if (this._questEngine == null) throw new Error("Quest engine host is unavailable.");
    let xmlWindow = this._questEngine.getXmlWindow("QuestEntry");
    let campaignWindow = this._questEngine.getXmlWindow("Campaign");
    let questWindow = this._questEngine.getXmlWindow("Quest");
    let entryArrowsWindow = this._questEngine.getXmlWindow("EntryArrows");
    let campaignCompletedWindow = this._questEngine.getXmlWindow("CampaignCompleted");
    if (
      xmlWindow == null ||
      campaignWindow == null ||
      questWindow == null ||
      entryArrowsWindow == null ||
      campaignCompletedWindow == null
    )
      throw new Error("Failed to build quest entry windows.");
    xmlWindow.addChild(campaignWindow);
    xmlWindow.addChild(questWindow);
    xmlWindow.addChild(campaignCompletedWindow);
    xmlWindow.addChild(entryArrowsWindow);
    let acceptButton = questWindow.findChildByName("accept_button");
    let cancelRegion = questWindow.findChildByName("cancel_region");
    if (acceptButton != null) {
      acceptButton.procedure = onAccept;
    }
    if (cancelRegion != null) {
      cancelRegion.procedure = onCancel;
    }
    let hintText = xmlWindow.findChildByName("hint_txt");
    let linkRegion = xmlWindow.findChildByName("link_region");
    if (hintText != null) {
      hintText.visible = false;
    }
    if (linkRegion != null) {
      linkRegion.visible = false;
    }
    let cancelText = xmlWindow.findChildByName("cancel_txt");
    if (cancelRegion != null && cancelText != null) {
      cancelRegion.width = cancelText.width;
      cancelRegion.x = questWindow.width - cancelRegion.width - QuestsList.CANCEL_LINK_OFFSET_FROM_RIGHT;
    }
    questWindow.x = campaignWindow.x + campaignWindow.width + QuestsList.COL_SPACING;
    xmlWindow.width = questWindow.x + questWindow.width;
    campaignCompletedWindow.x = questWindow.x;
    this.setEntryHeight(xmlWindow);
    return xmlWindow;
  }
  setEntryHeight(entry) {
    let campaignContainer = entry.findChildByName("campaign_container");
    let questContainer = entry.findChildByName("quest_container");
    let entryArrowsContainer = entry.findChildByName("entry_arrows_cont");
    if (campaignContainer == null || questContainer == null || entryArrowsContainer == null) return;
    campaignContainer.height = questContainer.height;
    entry.height = questContainer.height;
    entryArrowsContainer.x = campaignContainer.x + campaignContainer.width - 2;
    entryArrowsContainer.y = Math.floor((campaignContainer.height - entryArrowsContainer.height) / 2) + 1;
    let completionText = campaignContainer.findChildByName("completion_txt");
    if (completionText != null) {
      completionText.y = campaignContainer.height - QuestsList.COMPLETION_TEXT_OFFSET_FROM_BOTTOM;
    }
    let bgBottom = campaignContainer.findChildByName("bg_bottom");
    if (bgBottom != null) {
      bgBottom.height = Math.floor((campaignContainer.height - 4) / 2);
      bgBottom.y = 2 + bgBottom.height;
    }
  }
  refreshEntryDetails(entry, questMessageData) {
    if (this._questEngine == null) return;
    let campaignHeaderText = entry.findChildByName("campaign_header_txt");
    if (campaignHeaderText != null) {
      campaignHeaderText.caption = this._questEngine.getCampaignName(questMessageData);
      campaignHeaderText.y = campaignHeaderText.height <= 17 ? 12 : 2;
    }
    let completionText = entry.findChildByName("completion_txt");
    if (completionText != null) {
      completionText.caption = `${questMessageData.completedQuestsInCampaign}/${questMessageData.questCountInCampaign}`;
    }
    this._questEngine.setupCampaignImage(entry, questMessageData, true);
    this.setColor(entry, "bg", questMessageData.accepted, 4290944315, 4284769380);
    this.setColor(entry, "bg_top", questMessageData.accepted, 4294956936, 4290427578);
    this.setColor(entry, "bg_bottom", questMessageData.accepted, 4294952792, 4289440683);
    let completionBackgroundRedBitmap = entry.findChildByName("completion_bg_red_bitmap");
    let completionBgBlue = entry.findChildByName("completion_bg_blue_bitmap");
    let completionBgGreen = entry.findChildByName("completion_bg_green_bitmap");
    let arrow0 = entry.findChildByName("arrow_0");
    let arrow1 = entry.findChildByName("arrow_1");
    let questContainer = entry.findChildByName("quest_container");
    let campaignCompletedContainer = entry.findChildByName("campaign_completed_container");
    if (completionBackgroundRedBitmap != null) {
      completionBackgroundRedBitmap.visible =
        !questMessageData.completedCampaign && questMessageData.completedQuestsInCampaign < 1;
    }
    if (completionBgBlue != null) {
      completionBgBlue.visible = !questMessageData.completedCampaign && questMessageData.completedQuestsInCampaign > 0;
    }
    if (completionBgGreen != null) {
      completionBgGreen.visible = questMessageData.completedCampaign;
    }
    if (arrow0 != null) {
      arrow0.visible = !questMessageData.accepted;
    }
    if (arrow1 != null) {
      arrow1.visible = questMessageData.accepted;
    }
    if (questContainer != null) {
      questContainer.visible = !questMessageData.completedCampaign;
    }
    if (campaignCompletedContainer != null) {
      campaignCompletedContainer.visible = questMessageData.completedCampaign;
    }
    if (!questMessageData.completedCampaign && questContainer instanceof Object) {
      this.refreshEntryQuestDetails(questContainer, questMessageData);
      this.refreshDelay(entry, questMessageData);
    }
  }
  refreshDelay(entry, questMessageData) {
    let delayDescriptionText = entry.findChildByName("delay_desc_txt");
    let delayText = entry.findChildByName("delay_txt");
    if (delayDescriptionText?.visible) {
      let waitPeriodSeconds = questMessageData.waitPeriodSeconds;
      if (waitPeriodSeconds > 0) {
        if (delayText != null && this._questEngine != null) {
          delayText.caption = FriendlyTime.getFriendlyTime(this._questEngine.localization, waitPeriodSeconds);
        }
      } else {
        this.refreshEntryQuestDetails(entry, questMessageData);
        return true;
      }
    }
    return false;
  }
  refreshTimeLeft(entry, questMessageData) {
    let timeleftText = entry.findChildByName("timeleft_txt");
    if (timeleftText?.visible) {
      let secondsLeft = questMessageData.secondsLeft;
      if (secondsLeft < 0) return false;
      if (this._questEngine != null) {
        timeleftText.caption = FriendlyTime.getFriendlyTime(this._questEngine.localization, secondsLeft, ".short", 3);
      }
    }
    return true;
  }
  onAlert(unknownICoreWindowUtils1, windowEvent) {
    if (windowEvent.type === WindowEvent.WINDOW_EVENT_OK || windowEvent.type === WindowEvent.WINDOW_EVENT_CANCEL) {
      unknownICoreWindowUtils1.dispose();
    }
  }
  update(deltaMs) {
    if (!(this._window == null || !this._window.visible)) {
      this._msecsToRefresh -= deltaMs;
      !(this._msecsToRefresh > 0) &&
        ((this._msecsToRefresh = NextQuestTimer.REFRESH_PERIOD_IN_MSECS), this.refresh(true));
    }
  }
  handleQuestsEvent(event) {
    let openOnQuestsEvent = this._openOnQuestsEvent;
    this._openOnQuestsEvent = false;
    this.onQuests(event.quests, openOnQuestsEvent);
  }
  onQuests(quests, openWindow) {
    this._quests = [];
    for (let quest of quests)
      if (!this._questEngine?.isSeasonalQuest(quest)) {
        this._quests.push(quest);
      }
    if (!(!this.isVisible() && !openWindow)) {
      this.refresh(false);
      if (this._window != null) {
        this._window.visible = true;
        this._window.activate();
      }
      this._hasAcceptedQuest = quests.some((quest) => quest.accepted);
    }
  }
  refresh(delayOnly) {
    this.prepareWindow();
    if (this._list != null) {
      this._list.autoArrangeItems = false;
      for (let index = 0; ; index++)
        if (index < this._quests.length) this.refreshEntry(true, index, this._quests[index], delayOnly);
        else if (this.refreshEntry(false, index, null, delayOnly)) break;
      this._list.autoArrangeItems = true;
    }
  }
  prepareWindow() {
    if (
      this._window != null ||
      this._questEngine == null ||
      ((this._window = this._questEngine.getXmlWindow("Quests")), this._window == null)
    )
      return;
    let close = this._window.findChildByTag("close");
    if (close != null) {
      close.procedure = (...args) => this.onWindowClose(args[0], args[1]);
    }
    this._list = this._window.findChildByName("quest_list");
    this._scrollV = this._window.findChildByName("scroller");
    this._hcInfoText = this._window.findChildByName("hc_info_text");
    this._getHcBtn = this._window.findChildByName("get_hc_btn");
    this._window.center();
    if (this._list != null) {
      this._list.spacing = QuestsList.QUEST_LIST_SPACING;
    }
    this.setupHcDoubleDucketsInfo();
  }
  setupHcDoubleDucketsInfo() {
    if (this._questEngine == null || this._hcInfoText == null || this._getHcBtn == null) return;
    let hasClub = this._questEngine.sessionDataManager.hasClub;
    this._hcInfoText.text = hasClub
      ? this._questEngine.localization.getLocalization(
          "hc.has.double_duckets.info",
          "You get double duckets as you are an HC member!",
        )
      : this._questEngine.localization.getLocalization(
          "hc.get.double_duckets.info",
          "Get HC membership to gain double duckets!",
        );
    this._getHcBtn.visible = !hasClub;
    this._getHcBtn.addEventListener(WindowMouseEvent.CLICK, (...args) => this.onClickGetHc(args[0]));
  }
  refreshEntry(hasQuest, index, questMessageData, delayOnly) {
    if (this._list == null) return true;
    let listItem = this._list.getListItemAt(index);
    if (listItem == null) {
      if (!hasQuest) return true;
      listItem = this.createListEntry(
        (...args) => this.onAcceptQuest(args[0], args[1]),
        (...args) => this.onCancelQuest(args[0], args[1]),
      );
      this._list.addListItem(listItem);
    }
    if (!hasQuest || questMessageData == null) {
      listItem.visible = false;
      return false;
    }
    if (delayOnly) {
      this.refreshDelay(listItem, questMessageData);
    } else {
      this.refreshEntryDetails(listItem, questMessageData);
    }
    if (questMessageData.isSeasonal) {
      let visible = this.refreshTimeLeft(listItem, questMessageData);
      if (!visible && questMessageData.accepted) {
        this._questEngine?.send(new RejectQuestMessageComposer(questMessageData.id));
      }
      listItem.visible = visible;
    } else listItem.visible = true;
    return false;
  }
  refreshEntryQuestDetails(entry, questMessageData) {
    if (this._questEngine == null) return;
    let questHeaderText = entry.findChildByName("quest_header_txt");
    let descriptionText = entry.findChildByName("desc_txt");
    let timeleftText = entry.findChildByName("timeleft_txt");
    let hourglassIcon = entry.findChildByName("hourglass_icon");
    let cancelText = entry.findChildByName("cancel_txt");
    let cancelRegion = entry.findChildByName("cancel_region");
    let acceptButton = entry.findChildByName("accept_button");
    if (questHeaderText != null) {
      questHeaderText.caption = this._questEngine.getQuestRowTitle(questMessageData);
    }
    if (descriptionText != null) {
      descriptionText.caption = this._questEngine.getQuestDesc(questMessageData);
    }
    if (timeleftText != null) {
      timeleftText.visible = questMessageData.isSeasonal;
      if (questMessageData.isSeasonal) {
        timeleftText.caption = FriendlyTime.getFriendlyTime(
          this._questEngine.localization,
          questMessageData.secondsLeft,
          ".short",
          3,
        );
      }
    }
    if (hourglassIcon != null) {
      hourglassIcon.visible = questMessageData.isSeasonal;
      if (questMessageData.isSeasonal) {
        this.initHourglassIcon(entry);
      }
    }
    if (cancelText != null) {
      cancelText.visible = questMessageData.accepted;
    }
    if (cancelRegion != null) {
      cancelRegion.visible = questMessageData.accepted;
      cancelRegion.id = questMessageData.id;
    }
    if (acceptButton != null) {
      acceptButton.visible = !questMessageData.accepted;
      acceptButton.id = questMessageData.id;
    }
    this.setColor(entry, null, questMessageData.accepted, 15982264, 13158600);
    this.setColor(entry, "quest_header", questMessageData.accepted, 15577658, 9276813);
    if (questHeaderText != null) {
      questHeaderText.textColor = questMessageData.accepted ? 4294967295 : 4281808695;
    }
    if (timeleftText != null) {
      timeleftText.textColor = questMessageData.accepted ? 4294967295 : 4281808695;
    }
    this._questEngine.setupQuestImage(entry, questMessageData);
    this._questEngine.refreshReward(
      questMessageData.waitPeriodSeconds < 1,
      entry,
      questMessageData.activityPointType,
      questMessageData.rewardCurrencyAmount,
    );
    let delayDescText = entry.findChildByName("delay_desc_txt");
    let delayText = entry.findChildByName("delay_txt");
    if (delayDescText != null) {
      delayDescText.visible = questMessageData.waitPeriodSeconds > 0;
    }
    if (delayText != null) {
      delayText.visible = questMessageData.waitPeriodSeconds > 0;
    }
    if (descriptionText != null) {
      descriptionText.visible = questMessageData.waitPeriodSeconds < 1;
    }
  }
  initHourglassIcon(entry) {
    let hourglassIcon = entry.findChildByName("hourglass_icon");
    if (hourglassIcon == null || hourglassIcon.bitmap != null || this._questEngine == null) return;
    let content = this._questEngine.assets.getAssetByName("icon_hourglass_png")?.content;
    if (content != null) {
      hourglassIcon.bitmap = content.clone();
      hourglassIcon.width = hourglassIcon.bitmap.width;
      hourglassIcon.height = hourglassIcon.bitmap.height;
    }
  }
  onWindowClose(windowEvent, windowModel) {
    if (windowEvent.type !== WindowMouseEvent.CLICK || this._questEngine == null) return;
    this.close();
    if (
      this._questEngine.getInteger("new.identity", 0) > 0 &&
      this._rejectNotificationPending &&
      !this._hasAcceptedQuest
    ) {
      this._rejectNotificationPending = false;
      this._questEngine.habboHelp?.showWelcomeScreen(
        HabboToolbarIconEnum.PROGRESSION,
        "quests.rejectnotification",
        WelcomeScreenAlignmentEnum.LEFT,
      );
    }
  }
  onAcceptQuest(windowEvent, windowModel) {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._questEngine == null)) {
      this._questEngine.send(new AcceptQuestMessageComposer(windowModel.id));
    }
  }
  onCancelQuest(windowEvent, windowModel) {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._questEngine == null)) {
      this._questEngine.send(new RejectQuestMessageComposer(windowModel.id));
    }
  }
  onClickGetHc(windowMouseEvent) {
    this._questEngine?.catalog?.openCatalogPage(CatalogPageName.CATALOG_PAGE_CLUB, CatalogType.NORMAL);
  }
  setColor(entry, childName, accepted, acceptedColor, defaultColor) {
    let target = childName == null ? entry : entry.findChildByName(childName);
    if (target != null) {
      target.color = accepted ? acceptedColor : defaultColor;
    }
  }
};
