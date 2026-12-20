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
  createListEntry(e, t) {
    if (this._questEngine == null) throw new Error("Quest engine host is unavailable.");
    let xmlWindow = this._questEngine.getXmlWindow("QuestEntry");
    let xmlWindow2 = this._questEngine.getXmlWindow("Campaign");
    let xmlWindow3 = this._questEngine.getXmlWindow("Quest");
    let o = this._questEngine.getXmlWindow("EntryArrows");
    let d = this._questEngine.getXmlWindow("CampaignCompleted");
    if (xmlWindow == null || xmlWindow2 == null || xmlWindow3 == null || o == null || d == null)
      throw new Error("Failed to build quest entry windows.");
    xmlWindow.addChild(xmlWindow2);
    xmlWindow.addChild(xmlWindow3);
    xmlWindow.addChild(d);
    xmlWindow.addChild(o);
    let childByName = xmlWindow3.findChildByName("accept_button");
    let childByName2 = xmlWindow3.findChildByName("cancel_region");
    if (childByName != null) {
      childByName.procedure = e;
    }
    if (childByName2 != null) {
      childByName2.procedure = t;
    }
    let childByName3 = xmlWindow.findChildByName("hint_txt");
    let b = xmlWindow.findChildByName("link_region");
    if (childByName3 != null) {
      childByName3.visible = false;
    }
    if (b != null) {
      b.visible = false;
    }
    let _ = xmlWindow.findChildByName("cancel_txt");
    if (childByName2 != null && _ != null) {
      childByName2.width = _.width;
      childByName2.x = xmlWindow3.width - childByName2.width - QuestsList.CANCEL_LINK_OFFSET_FROM_RIGHT;
    }
    xmlWindow3.x = xmlWindow2.x + xmlWindow2.width + QuestsList.COL_SPACING;
    xmlWindow.width = xmlWindow3.x + xmlWindow3.width;
    d.x = xmlWindow3.x;
    this.setEntryHeight(xmlWindow);
    return xmlWindow;
  }
  setEntryHeight(e) {
    let childByName = e.findChildByName("campaign_container");
    let childByName2 = e.findChildByName("quest_container");
    let childByName3 = e.findChildByName("entry_arrows_cont");
    if (childByName == null || childByName2 == null || childByName3 == null) return;
    childByName.height = childByName2.height;
    e.height = childByName2.height;
    childByName3.x = childByName.x + childByName.width - 2;
    childByName3.y = Math.floor((childByName.height - childByName3.height) / 2) + 1;
    let s = childByName.findChildByName("completion_txt");
    if (s != null) {
      s.y = childByName.height - QuestsList.COMPLETION_TEXT_OFFSET_FROM_BOTTOM;
    }
    let o = childByName.findChildByName("bg_bottom");
    if (o != null) {
      o.height = Math.floor((childByName.height - 4) / 2);
      o.y = 2 + o.height;
    }
  }
  refreshEntryDetails(e, questMessageData) {
    if (this._questEngine == null) return;
    let childByName = e.findChildByName("campaign_header_txt");
    if (childByName != null) {
      childByName.caption = this._questEngine.getCampaignName(questMessageData);
      childByName.y = childByName.height <= 17 ? 12 : 2;
    }
    let childByName2 = e.findChildByName("completion_txt");
    if (childByName2 != null) {
      childByName2.caption = `${questMessageData.completedQuestsInCampaign}/${questMessageData.questCountInCampaign}`;
    }
    this._questEngine.setupCampaignImage(e, questMessageData, true);
    this.setColor(e, "bg", questMessageData.accepted, 4290944315, 4284769380);
    this.setColor(e, "bg_top", questMessageData.accepted, 4294956936, 4290427578);
    this.setColor(e, "bg_bottom", questMessageData.accepted, 4294952792, 4289440683);
    let childByName3 = e.findChildByName("completion_bg_red_bitmap");
    let o = e.findChildByName("completion_bg_blue_bitmap");
    let d = e.findChildByName("completion_bg_green_bitmap");
    let c = e.findChildByName("arrow_0");
    let f = e.findChildByName("arrow_1");
    let l = e.findChildByName("quest_container");
    let b = e.findChildByName("campaign_completed_container");
    if (childByName3 != null) {
      childByName3.visible = !questMessageData.completedCampaign && questMessageData.completedQuestsInCampaign < 1;
    }
    if (o != null) {
      o.visible = !questMessageData.completedCampaign && questMessageData.completedQuestsInCampaign > 0;
    }
    if (d != null) {
      d.visible = questMessageData.completedCampaign;
    }
    if (c != null) {
      c.visible = !questMessageData.accepted;
    }
    if (f != null) {
      f.visible = questMessageData.accepted;
    }
    if (l != null) {
      l.visible = !questMessageData.completedCampaign;
    }
    if (b != null) {
      b.visible = questMessageData.completedCampaign;
    }
    if (!questMessageData.completedCampaign && l instanceof Object) {
      this.refreshEntryQuestDetails(l, questMessageData);
      this.refreshDelay(e, questMessageData);
    }
  }
  refreshDelay(e, questMessageData) {
    let childByName = e.findChildByName("delay_desc_txt");
    let childByName2 = e.findChildByName("delay_txt");
    if (childByName?.visible) {
      let waitPeriodSeconds = questMessageData.waitPeriodSeconds;
      if (waitPeriodSeconds > 0) {
        if (childByName2 != null && this._questEngine != null) {
          childByName2.caption = FriendlyTime.getFriendlyTime(this._questEngine.localization, waitPeriodSeconds);
        }
      } else {
        this.refreshEntryQuestDetails(e, questMessageData);
        return true;
      }
    }
    return false;
  }
  refreshTimeLeft(e, questMessageData) {
    let childByName = e.findChildByName("timeleft_txt");
    if (childByName?.visible) {
      let secondsLeft = questMessageData.secondsLeft;
      if (secondsLeft < 0) return false;
      if (this._questEngine != null) {
        childByName.caption = FriendlyTime.getFriendlyTime(this._questEngine.localization, secondsLeft, ".short", 3);
      }
    }
    return true;
  }
  onAlert(unknownICoreWindowUtils1, windowEvent) {
    if (windowEvent.type === WindowEvent.WINDOW_EVENT_OK || windowEvent.type === WindowEvent.WINDOW_EVENT_CANCEL) {
      unknownICoreWindowUtils1.dispose();
    }
  }
  update(e) {
    if (!(this._window == null || !this._window.visible)) {
      this._msecsToRefresh -= e;
      !(this._msecsToRefresh > 0) &&
        ((this._msecsToRefresh = NextQuestTimer.REFRESH_PERIOD_IN_MSECS), this.refresh(true));
    }
  }
  handleQuestsEvent(event) {
    let openOnQuestsEvent = this._openOnQuestsEvent;
    this._openOnQuestsEvent = false;
    this.onQuests(event.quests, openOnQuestsEvent);
  }
  onQuests(e, t) {
    this._quests = [];
    for (let r of e)
      if (!this._questEngine?.isSeasonalQuest(r)) {
        this._quests.push(r);
      }
    if (!(!this.isVisible() && !t)) {
      this.refresh(false);
      if (this._window != null) {
        this._window.visible = true;
        this._window.activate();
      }
      this._hasAcceptedQuest = e.some((r) => r.accepted);
    }
  }
  refresh(e) {
    this.prepareWindow();
    if (this._list != null) {
      this._list.autoArrangeItems = false;
      for (let t = 0; ; t++)
        if (t < this._quests.length) this.refreshEntry(true, t, this._quests[t], e);
        else if (this.refreshEntry(false, t, null, e)) break;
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
    let childByTag = this._window.findChildByTag("close");
    if (childByTag != null) {
      childByTag.procedure = (...t) => this.onWindowClose(t[0], t[1]);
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
    this._getHcBtn.addEventListener(WindowMouseEvent.CLICK, (...t) => this.onClickGetHc(t[0]));
  }
  refreshEntry(e, t, questMessageData, a) {
    if (this._list == null) return true;
    let s = this._list.getListItemAt(t);
    if (s == null) {
      if (!e) return true;
      s = this.createListEntry(
        (...o) => this.onAcceptQuest(o[0], o[1]),
        (...o) => this.onCancelQuest(o[0], o[1]),
      );
      this._list.addListItem(s);
    }
    if (!e || questMessageData == null) {
      s.visible = false;
      return false;
    }
    if (a) {
      this.refreshDelay(s, questMessageData);
    } else {
      this.refreshEntryDetails(s, questMessageData);
    }
    if (questMessageData.isSeasonal) {
      let o = this.refreshTimeLeft(s, questMessageData);
      if (!o && questMessageData.accepted) {
        this._questEngine?.send(new RejectQuestMessageComposer(questMessageData.id));
      }
      s.visible = o;
    } else s.visible = true;
    return false;
  }
  refreshEntryQuestDetails(e, questMessageData) {
    if (this._questEngine == null) return;
    let childByName = e.findChildByName("quest_header_txt");
    let childByName2 = e.findChildByName("desc_txt");
    let childByName3 = e.findChildByName("timeleft_txt");
    let o = e.findChildByName("hourglass_icon");
    let d = e.findChildByName("cancel_txt");
    let c = e.findChildByName("cancel_region");
    let f = e.findChildByName("accept_button");
    if (childByName != null) {
      childByName.caption = this._questEngine.getQuestRowTitle(questMessageData);
    }
    if (childByName2 != null) {
      childByName2.caption = this._questEngine.getQuestDesc(questMessageData);
    }
    if (childByName3 != null) {
      childByName3.visible = questMessageData.isSeasonal;
      if (questMessageData.isSeasonal) {
        childByName3.caption = FriendlyTime.getFriendlyTime(
          this._questEngine.localization,
          questMessageData.secondsLeft,
          ".short",
          3,
        );
      }
    }
    if (o != null) {
      o.visible = questMessageData.isSeasonal;
      if (questMessageData.isSeasonal) {
        this.initHourglassIcon(e);
      }
    }
    if (d != null) {
      d.visible = questMessageData.accepted;
    }
    if (c != null) {
      c.visible = questMessageData.accepted;
      c.id = questMessageData.id;
    }
    if (f != null) {
      f.visible = !questMessageData.accepted;
      f.id = questMessageData.id;
    }
    this.setColor(e, null, questMessageData.accepted, 15982264, 13158600);
    this.setColor(e, "quest_header", questMessageData.accepted, 15577658, 9276813);
    if (childByName != null) {
      childByName.textColor = questMessageData.accepted ? 4294967295 : 4281808695;
    }
    if (childByName3 != null) {
      childByName3.textColor = questMessageData.accepted ? 4294967295 : 4281808695;
    }
    this._questEngine.setupQuestImage(e, questMessageData);
    this._questEngine.refreshReward(
      questMessageData.waitPeriodSeconds < 1,
      e,
      questMessageData.activityPointType,
      questMessageData.rewardCurrencyAmount,
    );
    let l = e.findChildByName("delay_desc_txt");
    let b = e.findChildByName("delay_txt");
    if (l != null) {
      l.visible = questMessageData.waitPeriodSeconds > 0;
    }
    if (b != null) {
      b.visible = questMessageData.waitPeriodSeconds > 0;
    }
    if (childByName2 != null) {
      childByName2.visible = questMessageData.waitPeriodSeconds < 1;
    }
  }
  initHourglassIcon(e) {
    let childByName = e.findChildByName("hourglass_icon");
    if (childByName == null || childByName.bitmap != null || this._questEngine == null) return;
    let content = this._questEngine.assets.getAssetByName("icon_hourglass_png")?.content;
    if (content != null) {
      childByName.bitmap = content.clone();
      childByName.width = childByName.bitmap.width;
      childByName.height = childByName.bitmap.height;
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
  setColor(e, t, r, a, s) {
    let o = t == null ? e : e.findChildByName(t);
    if (o != null) {
      o.color = r ? a : s;
    }
  }
};
