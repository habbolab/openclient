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
      let close = this._window.findChildByTag("close");
      if (close != null) {
        close.procedure = (...args) => this.onDetailsWindowClose(args[0], args[1]);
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
      let linkRegion = this._window.findChildByName("link_region");
      if (linkRegion != null) {
        linkRegion.procedure = (...args) => this.onLinkProc(args[0], args[1]);
      }
    }
    let entryContainer = this._window.findChildByName("entry_container");
    if (entryContainer == null) return;
    this._questEngine.questController.questsList.refreshEntryDetails(entryContainer, quest);
    let waiting = this._quest.waitPeriodSeconds > 0;
    let hintText = entryContainer.findChildByName("hint_txt");
    let textHeight = this.getTextHeight(hintText);
    if (hintText != null) {
      if (!waiting) {
        hintText.caption = this._questEngine.getQuestHint(quest);
        hintText.height = hintText.textHeight + QuestDetails.TEXT_HEIGHT_SPACING;
        hintText.initializeLinkStyle();
        hintText.addEventListener(WindowLinkEvent.WINDOW_EVENT_LINK, (...args) => this.onClickHtmlLink(args[0]));
      }
      hintText.visible = !waiting;
    }
    let hintHeightChange = this.getTextHeight(hintText) - textHeight;
    let linkHeightChange = this.setupLink(
      "link_region",
      (hintText?.y ?? 0) + (hintText?.height ?? 0) + QuestDetails.SPACING,
    );
    let questContainer = entryContainer.findChildByName("quest_container");
    if (questContainer != null) {
      questContainer.height += hintHeightChange + linkHeightChange;
    }
    this._questEngine.questController.questsList.setEntryHeight(entryContainer);
    this._window.height = entryContainer.height + QuestDetails.HEADER_SIZE;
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
    let linkRegion = this._window.findChildByName(linkRegionName);
    if (linkRegion == null) return 0;
    linkRegion.y = yPosition;
    let heightChange = 0;
    if (hasAnyLink && !linkRegion.visible) {
      heightChange = QuestDetails.SPACING + linkRegion.height;
    }
    if (!hasAnyLink && linkRegion.visible) {
      heightChange = -QuestDetails.SPACING - linkRegion.height;
    }
    linkRegion.visible = hasAnyLink;
    let linkCatalog = linkRegion.findChildByName("link_catalog");
    let linkNavigator = linkRegion.findChildByName("link_navigator");
    let linkRoom = linkRegion.findChildByName("link_room");
    if (linkCatalog != null) {
      linkCatalog.visible = hasCatalogLink;
    }
    if (linkNavigator != null) {
      linkNavigator.visible = hasNavigatorLink;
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
    let hasSearchTagCopy = this._questEngine.hasLocalizedValue(`${this._quest.getCampaignLocalizationKey()}.searchtag`);
    return this._quest.waitPeriodSeconds < 1 && (hasSearchTag || hasSearchTagCopy);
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
