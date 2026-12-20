var QuestDetails = class QuestDetails {
  constructor(questEngine) {
    this._questEngine = questEngine;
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
  onQuest(questMessageData) {
    if (this._openForNextQuest) {
      this._openForNextQuest = false;
      this.openDetails(questMessageData);
    } else {
      if (this._quest == null) {
        this.close();
      }
    }
  }
  onQuestCompleted(questMessageData) {
    if (this._quest == null || this._quest.id === questMessageData.id) {
      this.close();
    }
  }
  onQuestCancelled(event) {
    if (this._quest == null || this._quest.campaignChainCode === event) {
      this.close();
    }
  }
  onRoomExit() {
    this.close();
  }
  showDetails(questMessageData) {
    if (this._window?.visible && this._quest != null && questMessageData.id === this._quest.id) {
      this._window.visible = false;
      return;
    }
    this.openDetails(questMessageData);
  }
  openDetails(quest, openedFromCalendar = false) {
    if (this._questEngine == null || ((this._quest = quest), quest == null)) return;
    this._openedFromCalendar = openedFromCalendar;
    if (this._window == null) {
      this._window = this._questEngine.getXmlWindow("QuestDetails");
      if (this._window == null) return;
      let childByTag = this._window.findChildByTag("close");
      if (childByTag != null) {
        childByTag.procedure = (...u) => this.onDetailsWindowClose(u[0], u[1]);
      }
      this._window.center();
      let listEntry = this._questEngine.questController.questsList.createListEntry(
        (...u) => this.onAcceptQuest(u[0], u[1]),
        (...u) => this.onCancelQuest(u[0], u[1]),
      );
      listEntry.name = "entry_container";
      listEntry.x = QuestDetails.ENTRY_CONTAINER_LOCATION.x;
      listEntry.y = QuestDetails.ENTRY_CONTAINER_LOCATION.y;
      this._window.content?.addChild(listEntry);
      let childByName = this._window.findChildByName("link_region");
      if (childByName != null) {
        childByName.procedure = (...u) => this.onLinkProc(u[0], u[1]);
      }
    }
    let childByName = this._window.findChildByName("entry_container");
    if (childByName == null) return;
    this._questEngine.questController.questsList.refreshEntryDetails(childByName, quest);
    let a = this._quest.waitPeriodSeconds > 0;
    let childByName2 = childByName.findChildByName("hint_txt");
    let textHeight = this.getTextHeight(childByName2);
    if (childByName2 != null) {
      if (!a) {
        childByName2.caption = this._questEngine.getQuestHint(quest);
        childByName2.height = childByName2.textHeight + QuestDetails.TEXT_HEIGHT_SPACING;
        childByName2.initializeLinkStyle();
        childByName2.addEventListener(WindowLinkEvent.WINDOW_EVENT_LINK, (...l) => this.onClickHtmlLink(l[0]));
      }
      childByName2.visible = !a;
    }
    let d = this.getTextHeight(childByName2) - textHeight;
    let c = this.setupLink("link_region", (childByName2?.y ?? 0) + (childByName2?.height ?? 0) + QuestDetails.SPACING);
    let childByName3 = childByName.findChildByName("quest_container");
    if (childByName3 != null) {
      childByName3.height += d + c;
    }
    this._questEngine.questController.questsList.setEntryHeight(childByName);
    this._window.height = childByName.height + QuestDetails.HEADER_SIZE;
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
  set openForNextQuest(openForNextQuest) {
    this._openForNextQuest = openForNextQuest;
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  onClickHtmlLink(windowEvent) {
    let t = windowEvent;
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
    let childByName = this._window.findChildByName(e);
    if (childByName == null) return 0;
    childByName.y = t;
    let c = 0;
    if (o && !childByName.visible) {
      c = QuestDetails.SPACING + childByName.height;
    }
    if (!o && childByName.visible) {
      c = -QuestDetails.SPACING - childByName.height;
    }
    childByName.visible = o;
    let childByName2 = childByName.findChildByName("link_catalog");
    let childByName3 = childByName.findChildByName("link_navigator");
    let b = childByName.findChildByName("link_room");
    if (childByName2 != null) {
      childByName2.visible = r;
    }
    if (childByName3 != null) {
      childByName3.visible = a;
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
  getTextHeight(textWindow) {
    return textWindow?.visible ? textWindow.height : 0;
  }
  onDetailsWindowClose(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK && this._window != null) {
      this._window.visible = false;
    }
  }
  onLinkProc(windowEvent, windowModel = null) {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._questEngine == null || this._quest == null)) {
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
  onAcceptQuest(windowEvent, windowModel) {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._questEngine == null || this._quest == null)) {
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
  onCancelQuest(windowEvent, windowModel) {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._questEngine == null || this._quest == null)) {
      this._questEngine.send(new RejectQuestMessageComposer(this._quest.id));
    }
  }
};
