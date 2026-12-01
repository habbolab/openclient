var QuestDetails = class QuestDetails {
  constructor(e) {
    this._questEngine = e;
  }
  static {
    __name(this, "QuestDetails");
  }
  static HEADER_SIZE = 56;
  static SPACING = 5;
  static TEXT_HEIGHT_SPACING = 5;
  static ENTRY_CONTAINER_LOCATION = new FlashPoint(8, 8);
  static QUEST_TYPES_WITH_CATALOG_LINK = ["PLACE_ITEM", "PLACE_FLOOR", "PLACE_WALLPAPER", "PET_DRINK", "PET_EAT"];
  _openedFromCalendar = false;
  _msecsToRefresh = 0;
  _openForNextQuest = false;
  _quest = null;
  _window = null;
  dispose() {
    this._questEngine = null;
    this._quest = null;
    this._window?.dispose();
    this._window = null;
  }
  get disposed() {
    return this._questEngine == null;
  }
  onQuest(e) {
    if (this._openForNextQuest) {
      this._openForNextQuest = false;
      this.openDetails(e);
    } else {
      if (this._quest == null) {
        this.close();
      }
    }
  }
  onQuestCompleted(e) {
    if (this._quest == null || this._quest.id === e.id) {
      this.close();
    }
  }
  onQuestCancelled(e) {
    if (this._quest == null || this._quest.campaignChainCode === e) {
      this.close();
    }
  }
  onRoomExit() {
    this.close();
  }
  showDetails(e) {
    if (this._window?.visible && this._quest != null && e.id === this._quest.id) {
      this._window.visible = false;
      return;
    }
    this.openDetails(e);
  }
  openDetails(e, t = false) {
    if (this._questEngine == null || ((this._quest = e), e == null)) return;
    this._openedFromCalendar = t;
    if (this._window == null) {
      this._window = this._questEngine.getXmlWindow("QuestDetails");
      if (this._window == null) return;
      let l = this._window.findChildByTag("close");
      if (l != null) {
        l.procedure = (...u) => this.onDetailsWindowClose(u[0], u[1]);
      }
      this._window.center();
      let b = this._questEngine.questController.questsList.createListEntry(
        (...u) => this.onAcceptQuest(u[0], u[1]),
        (...u) => this.onCancelQuest(u[0], u[1]),
      );
      b.name = "entry_container";
      b.x = QuestDetails.ENTRY_CONTAINER_LOCATION.x;
      b.y = QuestDetails.ENTRY_CONTAINER_LOCATION.y;
      this._window.content?.addChild(b);
      let _ = this._window.findChildByName("link_region");
      if (_ != null) {
        _.procedure = (...u) => this.onLinkProc(u[0], u[1]);
      }
    }
    let r = this._window.findChildByName("entry_container");
    if (r == null) return;
    this._questEngine.questController.questsList.refreshEntryDetails(r, e);
    let a = this._quest.waitPeriodSeconds > 0;
    let s = r.findChildByName("hint_txt");
    let o = this.getTextHeight(s);
    if (s != null) {
      if (!a) {
        s.caption = this._questEngine.getQuestHint(e);
        s.height = s.textHeight + QuestDetails.TEXT_HEIGHT_SPACING;
        s.initializeLinkStyle();
        s.addEventListener(WindowLinkEvent.WINDOW_EVENT_LINK, (...l) => this.onClickHtmlLink(l[0]));
      }
      s.visible = !a;
    }
    let d = this.getTextHeight(s) - o;
    let c = this.setupLink("link_region", (s?.y ?? 0) + (s?.height ?? 0) + QuestDetails.SPACING);
    let f = r.findChildByName("quest_container");
    if (f != null) {
      f.height += d + c;
    }
    this._questEngine.questController.questsList.setEntryHeight(r);
    this._window.height = r.height + QuestDetails.HEADER_SIZE;
    this._window.visible = true;
    this._window.activate();
  }
  update(e) {
    if (
      this._window == null ||
      !this._window.visible ||
      this._questEngine == null ||
      this._quest == null ||
      ((this._msecsToRefresh -= e), this._msecsToRefresh > 0)
    )
      return;
    this._msecsToRefresh = NextQuestTimer.REFRESH_PERIOD_IN_MSECS;
    if (this._questEngine.questController.questsList.refreshDelay(this._window, this._quest)) {
      this.openDetails(this._quest, this._openedFromCalendar);
    }
  }
  set openForNextQuest(e) {
    this._openForNextQuest = e;
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  onClickHtmlLink(e) {
    let t = e;
    if (t != null) {
      HabboWebTools.openWebPageAndMinimizeClient(t.link);
    }
  }
  setupLink(e, t) {
    if (this._window == null) return 0;
    let r = this.hasCatalogLink();
    let a = !r && this.hasNavigatorLink();
    let s = !r && !a && this.hasRoomLink();
    let o = r || a || s;
    let d = this._window.findChildByName(e);
    if (d == null) return 0;
    d.y = t;
    let c = 0;
    if (o && !d.visible) {
      c = QuestDetails.SPACING + d.height;
    }
    if (!o && d.visible) {
      c = -QuestDetails.SPACING - d.height;
    }
    d.visible = o;
    let f = d.findChildByName("link_catalog");
    let l = d.findChildByName("link_navigator");
    let b = d.findChildByName("link_room");
    if (f != null) {
      f.visible = r;
    }
    if (l != null) {
      l.visible = a;
    }
    if (b != null) {
      b.visible = s;
    }
    return c;
  }
  hasCatalogLink() {
    return (
      this._quest != null &&
      this._quest.waitPeriodSeconds < 1 &&
      QuestDetails.QUEST_TYPES_WITH_CATALOG_LINK.indexOf(this._quest.type) > -1
    );
  }
  hasNavigatorLink() {
    if (this._questEngine == null || this._quest == null) return false;
    let e = this._questEngine.hasLocalizedValue(`${this._quest.getCampaignLocalizationKey()}.searchtag`);
    let t = this._questEngine.hasLocalizedValue(`${this._quest.getCampaignLocalizationKey()}.searchtag`);
    return this._quest.waitPeriodSeconds < 1 && (e || t);
  }
  hasRoomLink() {
    return (
      this._questEngine != null &&
      this._quest != null &&
      this._quest.waitPeriodSeconds < 1 &&
      this._questEngine.isSeasonalQuest(this._quest) &&
      this._questEngine.hasQuestRoomsIds()
    );
  }
  getTextHeight(e) {
    return e?.visible ? e.height : 0;
  }
  onDetailsWindowClose(e, t) {
    if (e.type === WindowMouseEvent.CLICK && this._window != null) {
      this._window.visible = false;
    }
  }
  onLinkProc(e, t = null) {
    if (!(e.type !== WindowMouseEvent.CLICK || this._questEngine == null || this._quest == null)) {
      if (this.hasCatalogLink()) {
        this._questEngine.openCatalog(this._quest);
      } else {
        if (this.hasNavigatorLink()) {
          this._questEngine.openNavigator(this._quest);
        } else {
          this._questEngine.goToQuestRooms();
        }
      }
    }
  }
  onAcceptQuest(e, t) {
    if (!(e.type !== WindowMouseEvent.CLICK || this._questEngine == null || this._quest == null)) {
      if (this._questEngine.currentlyInRoom) {
        this._questEngine.send(new AcceptQuestMessageComposer(this._quest.id));
      } else {
        this._questEngine.send(new ActivateQuestMessageComposer(this._quest.id));
      }
      if (this._window != null) {
        this._window.visible = false;
      }
      this._questEngine.questController.seasonalCalendarWindow?.close();
      if (this._openedFromCalendar && this._questEngine.isSeasonalQuest(this._quest)) {
        this._questEngine.goToQuestRooms();
      }
    }
  }
  onCancelQuest(e, t) {
    if (!(e.type !== WindowMouseEvent.CLICK || this._questEngine == null || this._quest == null)) {
      this._questEngine.send(new RejectQuestMessageComposer(this._quest.id));
    }
  }
};
