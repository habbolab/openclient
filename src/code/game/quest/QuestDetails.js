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
        childByTag.procedure = (...args) => this.onDetailsWindowClose(args[0], args[1]);
      }
      this._window.center();
      let listEntry = this._questEngine.questController.questsList.createListEntry(
        (...args) => this.onAcceptQuest(args[0], args[1]),
        (...args) => this.onCancelQuest(args[0], args[1]),
      );
      listEntry.name = "entry_container";
      listEntry.x = QuestDetails.ENTRY_CONTAINER_LOCATION.x;
      listEntry.y = QuestDetails.ENTRY_CONTAINER_LOCATION.y;
      this._window.content?.addChild(listEntry);
      let childByName = this._window.findChildByName("link_region");
      if (childByName != null) {
        childByName.procedure = (...args) => this.onLinkProc(args[0], args[1]);
      }
    }
    let childByName = this._window.findChildByName("entry_container");
    if (childByName == null) return;
    this._questEngine.questController.questsList.refreshEntryDetails(childByName, quest);
    let waiting = this._quest.waitPeriodSeconds > 0;
    let childByName2 = childByName.findChildByName("hint_txt");
    let textHeight = this.getTextHeight(childByName2);
    if (childByName2 != null) {
      if (!waiting) {
        childByName2.caption = this._questEngine.getQuestHint(quest);
        childByName2.height = childByName2.textHeight + QuestDetails.TEXT_HEIGHT_SPACING;
        childByName2.initializeLinkStyle();
        childByName2.addEventListener(WindowLinkEvent.WINDOW_EVENT_LINK, (...args) => this.onClickHtmlLink(args[0]));
      }
      childByName2.visible = !waiting;
    }
    let hintHeightChange = this.getTextHeight(childByName2) - textHeight;
    let linkHeightChange = this.setupLink(
      "link_region",
      (childByName2?.y ?? 0) + (childByName2?.height ?? 0) + QuestDetails.SPACING,
    );
    let childByName3 = childByName.findChildByName("quest_container");
    if (childByName3 != null) {
      childByName3.height += hintHeightChange + linkHeightChange;
    }
    this._questEngine.questController.questsList.setEntryHeight(childByName);
    this._window.height = childByName.height + QuestDetails.HEADER_SIZE;
    this._window.visible = true;
    this._window.activate();
  }
  update(deltaMs) {
    if (
      this._window == null ||
      !this._window.visible ||
      this._questEngine == null ||
      this._quest == null ||
      ((this._msecsToRefresh -= deltaMs), this._msecsToRefresh > 0)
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
    let linkEvent = windowEvent;
    if (linkEvent != null) {
      HabboWebTools.openWebPageAndMinimizeClient(linkEvent.link);
    }
  }
  setupLink(linkRegionName, yPosition) {
    if (this._window == null) return 0;
    let hasCatalogLink = this.hasCatalogLink();
    let hasNavigatorLink = !hasCatalogLink && this.hasNavigatorLink();
    let hasRoomLink = !hasCatalogLink && !hasNavigatorLink && this.hasRoomLink();
    let hasAnyLink = hasCatalogLink || hasNavigatorLink || hasRoomLink;
    let childByName = this._window.findChildByName(linkRegionName);
    if (childByName == null) return 0;
    childByName.y = yPosition;
    let heightChange = 0;
    if (hasAnyLink && !childByName.visible) {
      heightChange = QuestDetails.SPACING + childByName.height;
    }
    if (!hasAnyLink && childByName.visible) {
      heightChange = -QuestDetails.SPACING - childByName.height;
    }
    childByName.visible = hasAnyLink;
    let childByName2 = childByName.findChildByName("link_catalog");
    let childByName3 = childByName.findChildByName("link_navigator");
    let linkRoom = childByName.findChildByName("link_room");
    if (childByName2 != null) {
      childByName2.visible = hasCatalogLink;
    }
    if (childByName3 != null) {
      childByName3.visible = hasNavigatorLink;
    }
    if (linkRoom != null) {
      linkRoom.visible = hasRoomLink;
    }
    return heightChange;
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
    let hasSearchTag = this._questEngine.hasLocalizedValue(`${this._quest.getCampaignLocalizationKey()}.searchtag`);
    let t = this._questEngine.hasLocalizedValue(`${this._quest.getCampaignLocalizationKey()}.searchtag`);
    return this._quest.waitPeriodSeconds < 1 && (hasSearchTag || t);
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
