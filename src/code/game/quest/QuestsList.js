var QuestsList = class QuestsList {
  constructor(e) {
    this._questEngine = e;
    this._questEngine?.events.addEventListener?.(QuestsListEvent.QUESTS, this.onQuestsEvent);
  }
  static {
    __name(this, "QuestsList");
  }
  static COL_SPACING = 5;
  static QUEST_LIST_SPACING = 10;
  static CANCEL_LINK_OFFSET_FROM_RIGHT = 10;
  static COMPLETION_TEXT_OFFSET_FROM_BOTTOM = 30;
  onQuestsEvent = __name((e) => this.handleQuestsEvent(e), "onQuestsEvent");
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
    let r = this._questEngine.getXmlWindow("QuestEntry");
    let a = this._questEngine.getXmlWindow("Campaign");
    let s = this._questEngine.getXmlWindow("Quest");
    let o = this._questEngine.getXmlWindow("EntryArrows");
    let d = this._questEngine.getXmlWindow("CampaignCompleted");
    if (r == null || a == null || s == null || o == null || d == null)
      throw new Error("Failed to build quest entry windows.");
    r.addChild(a);
    r.addChild(s);
    r.addChild(d);
    r.addChild(o);
    let c = s.findChildByName("accept_button");
    let f = s.findChildByName("cancel_region");
    if (c != null) {
      c.procedure = e;
    }
    if (f != null) {
      f.procedure = t;
    }
    let l = r.findChildByName("hint_txt");
    let b = r.findChildByName("link_region");
    if (l != null) {
      l.visible = false;
    }
    if (b != null) {
      b.visible = false;
    }
    let _ = r.findChildByName("cancel_txt");
    if (f != null && _ != null) {
      f.width = _.width;
      f.x = s.width - f.width - QuestsList.CANCEL_LINK_OFFSET_FROM_RIGHT;
    }
    s.x = a.x + a.width + QuestsList.COL_SPACING;
    r.width = s.x + s.width;
    d.x = s.x;
    this.setEntryHeight(r);
    return r;
  }
  setEntryHeight(e) {
    let t = e.findChildByName("campaign_container");
    let r = e.findChildByName("quest_container");
    let a = e.findChildByName("entry_arrows_cont");
    if (t == null || r == null || a == null) return;
    t.height = r.height;
    e.height = r.height;
    a.x = t.x + t.width - 2;
    a.y = Math.floor((t.height - a.height) / 2) + 1;
    let s = t.findChildByName("completion_txt");
    if (s != null) {
      s.y = t.height - QuestsList.COMPLETION_TEXT_OFFSET_FROM_BOTTOM;
    }
    let o = t.findChildByName("bg_bottom");
    if (o != null) {
      o.height = Math.floor((t.height - 4) / 2);
      o.y = 2 + o.height;
    }
  }
  refreshEntryDetails(e, t) {
    if (this._questEngine == null) return;
    let r = e.findChildByName("campaign_header_txt");
    if (r != null) {
      r.caption = this._questEngine.getCampaignName(t);
      r.y = r.height <= 17 ? 12 : 2;
    }
    let a = e.findChildByName("completion_txt");
    if (a != null) {
      a.caption = `${t.completedQuestsInCampaign}/${t.questCountInCampaign}`;
    }
    this._questEngine.setupCampaignImage(e, t, true);
    this.setColor(e, "bg", t.accepted, 4290944315, 4284769380);
    this.setColor(e, "bg_top", t.accepted, 4294956936, 4290427578);
    this.setColor(e, "bg_bottom", t.accepted, 4294952792, 4289440683);
    let s = e.findChildByName("completion_bg_red_bitmap");
    let o = e.findChildByName("completion_bg_blue_bitmap");
    let d = e.findChildByName("completion_bg_green_bitmap");
    let c = e.findChildByName("arrow_0");
    let f = e.findChildByName("arrow_1");
    let l = e.findChildByName("quest_container");
    let b = e.findChildByName("campaign_completed_container");
    if (s != null) {
      s.visible = !t.completedCampaign && t.completedQuestsInCampaign < 1;
    }
    if (o != null) {
      o.visible = !t.completedCampaign && t.completedQuestsInCampaign > 0;
    }
    if (d != null) {
      d.visible = t.completedCampaign;
    }
    if (c != null) {
      c.visible = !t.accepted;
    }
    if (f != null) {
      f.visible = t.accepted;
    }
    if (l != null) {
      l.visible = !t.completedCampaign;
    }
    if (b != null) {
      b.visible = t.completedCampaign;
    }
    if (!t.completedCampaign && l instanceof Object) {
      this.refreshEntryQuestDetails(l, t);
      this.refreshDelay(e, t);
    }
  }
  refreshDelay(e, t) {
    let r = e.findChildByName("delay_desc_txt");
    let a = e.findChildByName("delay_txt");
    if (r?.visible) {
      let s = t.waitPeriodSeconds;
      if (s > 0) {
        if (a != null && this._questEngine != null) {
          a.caption = FriendlyTime.getFriendlyTime(this._questEngine.localization, s);
        }
      } else {
        this.refreshEntryQuestDetails(e, t);
        return true;
      }
    }
    return false;
  }
  refreshTimeLeft(e, t) {
    let r = e.findChildByName("timeleft_txt");
    if (r?.visible) {
      let a = t.secondsLeft;
      if (a < 0) return false;
      if (this._questEngine != null) {
        r.caption = FriendlyTime.getFriendlyTime(this._questEngine.localization, a, ".short", 3);
      }
    }
    return true;
  }
  onAlert(e, t) {
    if (t.type === WindowEvent.WINDOW_EVENT_OK || t.type === WindowEvent.WINDOW_EVENT_CANCEL) {
      e.dispose();
    }
  }
  update(e) {
    if (!(this._window == null || !this._window.visible)) {
      this._msecsToRefresh -= e;
      !(this._msecsToRefresh > 0) &&
        ((this._msecsToRefresh = NextQuestTimer.REFRESH_PERIOD_IN_MSECS), this.refresh(true));
    }
  }
  handleQuestsEvent(e) {
    let t = this._openOnQuestsEvent;
    this._openOnQuestsEvent = false;
    this.onQuests(e.quests, t);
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
    let e = this._window.findChildByTag("close");
    if (e != null) {
      e.procedure = (...t) => this.onWindowClose(t[0], t[1]);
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
    let e = this._questEngine.sessionDataManager.hasClub;
    this._hcInfoText.text = e
      ? this._questEngine.localization.getLocalization(
          "hc.has.double_duckets.info",
          "You get double duckets as you are an HC member!",
        )
      : this._questEngine.localization.getLocalization(
          "hc.get.double_duckets.info",
          "Get HC membership to gain double duckets!",
        );
    this._getHcBtn.visible = !e;
    this._getHcBtn.addEventListener(WindowMouseEvent.CLICK, (...t) => this.onClickGetHc(t[0]));
  }
  refreshEntry(e, t, r, a) {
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
    if (!e || r == null) {
      s.visible = false;
      return false;
    }
    if (a) {
      this.refreshDelay(s, r);
    } else {
      this.refreshEntryDetails(s, r);
    }
    if (r.isSeasonal) {
      let o = this.refreshTimeLeft(s, r);
      if (!o && r.accepted) {
        this._questEngine?.send(new RejectQuestMessageComposer(r.id));
      }
      s.visible = o;
    } else s.visible = true;
    return false;
  }
  refreshEntryQuestDetails(e, t) {
    if (this._questEngine == null) return;
    let r = e.findChildByName("quest_header_txt");
    let a = e.findChildByName("desc_txt");
    let s = e.findChildByName("timeleft_txt");
    let o = e.findChildByName("hourglass_icon");
    let d = e.findChildByName("cancel_txt");
    let c = e.findChildByName("cancel_region");
    let f = e.findChildByName("accept_button");
    if (r != null) {
      r.caption = this._questEngine.getQuestRowTitle(t);
    }
    if (a != null) {
      a.caption = this._questEngine.getQuestDesc(t);
    }
    if (s != null) {
      s.visible = t.isSeasonal;
      if (t.isSeasonal) {
        s.caption = FriendlyTime.getFriendlyTime(this._questEngine.localization, t.secondsLeft, ".short", 3);
      }
    }
    if (o != null) {
      o.visible = t.isSeasonal;
      if (t.isSeasonal) {
        this.initHourglassIcon(e);
      }
    }
    if (d != null) {
      d.visible = t.accepted;
    }
    if (c != null) {
      c.visible = t.accepted;
      c.id = t.id;
    }
    if (f != null) {
      f.visible = !t.accepted;
      f.id = t.id;
    }
    this.setColor(e, null, t.accepted, 15982264, 13158600);
    this.setColor(e, "quest_header", t.accepted, 15577658, 9276813);
    if (r != null) {
      r.textColor = t.accepted ? 4294967295 : 4281808695;
    }
    if (s != null) {
      s.textColor = t.accepted ? 4294967295 : 4281808695;
    }
    this._questEngine.setupQuestImage(e, t);
    this._questEngine.refreshReward(t.waitPeriodSeconds < 1, e, t.activityPointType, t.rewardCurrencyAmount);
    let l = e.findChildByName("delay_desc_txt");
    let b = e.findChildByName("delay_txt");
    if (l != null) {
      l.visible = t.waitPeriodSeconds > 0;
    }
    if (b != null) {
      b.visible = t.waitPeriodSeconds > 0;
    }
    if (a != null) {
      a.visible = t.waitPeriodSeconds < 1;
    }
  }
  initHourglassIcon(e) {
    let t = e.findChildByName("hourglass_icon");
    if (t == null || t.bitmap != null || this._questEngine == null) return;
    let a = this._questEngine.assets.getAssetByName("icon_hourglass_png")?.content;
    if (a != null) {
      t.bitmap = a.clone();
      t.width = t.bitmap.width;
      t.height = t.bitmap.height;
    }
  }
  onWindowClose(e, t) {
    if (e.type !== WindowMouseEvent.CLICK || this._questEngine == null) return;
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
  onAcceptQuest(e, t) {
    if (!(e.type !== WindowMouseEvent.CLICK || this._questEngine == null)) {
      this._questEngine.send(new AcceptQuestMessageComposer(t.id));
    }
  }
  onCancelQuest(e, t) {
    if (!(e.type !== WindowMouseEvent.CLICK || this._questEngine == null)) {
      this._questEngine.send(new RejectQuestMessageComposer(t.id));
    }
  }
  onClickGetHc(e) {
    this._questEngine?.catalog?.openCatalogPage(CatalogPageName.CATALOG_PAGE_CLUB, CatalogType.NORMAL);
  }
  setColor(e, t, r, a, s) {
    let o = t == null ? e : e.findChildByName(t);
    if (o != null) {
      o.color = r ? a : s;
    }
  }
};
