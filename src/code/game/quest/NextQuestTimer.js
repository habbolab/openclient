var NextQuestTimer = class NextQuestTimer {
  constructor(e) {
    this._questEngine = e;
  }
  static {
    __name(this, "NextQuestTimer");
  }
  static REFRESH_PERIOD_IN_MSECS = 1e3;
  static TOOLBAR_EXTENSION_ID = "next_quest";
  _expanded = false;
  _msecsToRefresh = 0;
  _quest = null;
  _window = null;
  dispose() {
    if (this._questEngine?.toolbar?.extensionView != null) {
      this._questEngine.toolbar.extensionView.detachExtension(NextQuestTimer.TOOLBAR_EXTENSION_ID);
    }
    this._questEngine = null;
    this._quest = null;
    this._window?.dispose();
    this._window = null;
  }
  get disposed() {
    return this._questEngine == null;
  }
  onQuestCancelled() {
    this._quest = null;
    this.close();
  }
  onRoomExit() {
    if (this._window == null || !this._window.visible) return;
    let e = this._window.findChildByName("more_info_region");
    let t = this._window.findChildByName("more_info_txt");
    if (e != null) {
      e.visible = false;
    }
    if (t != null) {
      t.visible = false;
    }
  }
  onQuest(e) {
    if (e.waitPeriodSeconds < 1) {
      this.close();
      return;
    }
    this._quest = e;
    this.prepareWindow();
    this.refreshVisibility();
    if (this._window != null) {
      this._window.visible = true;
      this._questEngine?.toolbar?.extensionView?.attachExtension(NextQuestTimer.TOOLBAR_EXTENSION_ID, this._window);
    }
  }
  update(e) {
    if (!(this._window == null || !this._window.visible)) {
      this._msecsToRefresh -= e;
      !(this._msecsToRefresh > 0) && ((this._msecsToRefresh = NextQuestTimer.REFRESH_PERIOD_IN_MSECS), this.refresh());
    }
  }
  isVisible() {
    return this._window?.visible === true;
  }
  close() {
    if (!(this._window == null || !this._window.visible)) {
      this._window.visible = false;
      this._questEngine?.toolbar?.extensionView?.detachExtension(NextQuestTimer.TOOLBAR_EXTENSION_ID);
    }
  }
  prepareWindow() {
    if (
      this._window != null ||
      this._questEngine == null ||
      ((this._window = this._questEngine.getXmlWindow("NextQuestTimer")), this._window == null)
    )
      return;
    this._window.x = 0;
    this._window.y = 0;
    let e = this._window.findChildByName("more_info_region");
    let t = this._window.findChildByName("quest_timer_expanded");
    let r = this._window.findChildByName("quest_timer_contracted");
    if (e != null) {
      e.procedure = (...a) => this.onMoreInfo(a[0], a[1]);
    }
    if (t != null) {
      t.procedure = (...a) => this.onToggleExpanded(a[0], a[1]);
    }
    if (r != null) {
      r.procedure = (...a) => this.onToggleExpanded(a[0], a[1]);
    }
  }
  refresh() {
    if (this._questEngine == null || this._quest == null || this._window == null) return;
    let e = this._quest.waitPeriodSeconds;
    if (e < 1) {
      this.close();
      this._quest.waitPeriodSeconds = 0;
      this._questEngine.questController.onQuest(this._quest);
      return;
    }
    let t = FriendlyTime.getFriendlyTime(this._questEngine.localization, e);
    let r = `${this._quest.getCampaignLocalizationKey()}.delayedmsg`;
    this._questEngine.localization.registerParameter("quests.nextquesttimer.caption.contracted", "time", t);
    this._questEngine.localization.registerParameter(r, "time", t);
    let a = this._window.findChildByName("quest_header_txt");
    let s = this._window.findChildByName("desc_txt");
    if (a != null) {
      a.caption = this._questEngine.localization.getLocalization(
        `quests.nextquesttimer.caption.${this._expanded ? "expanded" : "contracted"}`,
      );
    }
    if (s != null) {
      s.caption = this._questEngine.localization.getLocalization(r, r);
    }
  }
  refreshVisibility() {
    if (this._window == null || this._questEngine == null) return;
    let e = this._window.findChildByName("quest_timer_expanded");
    let t = this._window.findChildByName("quest_timer_contracted");
    let r = this._window.findChildByName("more_info_txt");
    let a = this._window.findChildByName("more_info_region");
    let s = this._window.findChildByName("quest_pic_bitmap");
    let o = this._window.findChildByName("desc_txt");
    if (e != null) {
      e.visible = this._expanded;
    }
    if (t != null) {
      t.visible = !this._expanded;
    }
    if (r != null) {
      r.visible = this._expanded && this._questEngine.currentlyInRoom;
    }
    if (a != null) {
      a.visible = this._expanded && this._questEngine.currentlyInRoom;
    }
    if (s != null) {
      s.visible = this._expanded;
    }
    if (o != null) {
      o.visible = this._expanded;
    }
    this.refresh();
  }
  onMoreInfo(e, t) {
    if (!(e.type !== WindowMouseEvent.CLICK || this._quest == null || this._questEngine == null)) {
      this._questEngine.questController.questDetails.showDetails(this._quest);
    }
  }
  onToggleExpanded(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      this._expanded = !this._expanded;
      this.refreshVisibility();
    }
  }
};
