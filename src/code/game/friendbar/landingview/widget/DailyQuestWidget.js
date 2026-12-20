var DailyQuestWidget = class DailyQuestWidget {
  constructor(landingView) {
    this._landingView = landingView;
  }
  static {
    __name(this, "DailyQuestWidget");
  }
  _container = null;
  _data = null;
  _easyQuestCount = 0;
  _hardQuestCount = 0;
  _index = 0;
  _headerLineRightEdge = 0;
  _slot = 0;
  _configurationCode = "";
  set configurationCode(configurationCode) {
    this._configurationCode = configurationCode;
  }
  set slot(slot) {
    this._slot = slot;
  }
  get container() {
    return this._container;
  }
  get disposed() {
    return this._landingView == null;
  }
  dispose() {
    this._landingView = null;
    this._container = null;
    this._data = null;
  }
  initialize() {
    this._container = this._landingView?.getXmlWindow("daily_quest");
    if (this._container == null || this._landingView == null) return;
    this._landingView.communicationManager?.addHabboConnectionMessageEvent(
      new QuestDailyMessageEvent((messageEvent) => {
        this.onDailyQuest(messageEvent);
      }),
    );
    this._container.findChildByName("accept_button").procedure = this.onAcceptButton;
    this._container.findChildByName("go_button").procedure = this.onGoButton;
    this._container.findChildByName("next_quest_region").procedure = this.onNextQuest;
    this._container.findChildByName("cancel_quest_region").procedure = this.onCancelQuest;
    this._container.findChildByName("easy_region").procedure = this.onEasyRegion;
    this._container.findChildByName("hard_region").procedure = this.onHardRegion;
    let hdrLine = this._container.findChildByName("hdr_line");
    this._headerLineRightEdge = (hdrLine?.x ?? 0) + (hdrLine?.width ?? 0);
    GenericWidget.configureLayout(this._landingView, this._slot, this._configurationCode, this._container);
  }
  refresh() {
    this._index = 0;
    this._landingView?.send(new GetDailyQuestMessageComposer(true, 0));
  }
  getQuestName() {
    return this._data == null ? "" : "${" + this._data.getQuestLocalizationKey() + ".name}";
  }
  static moveChildrenToRow(container, gap) {
    let nextX = 0;
    for (let i = 0; i < container.numChildren; i++) {
      let child = container.getChildAt(i);
      if (child != null) {
        child.x = nextX;
        nextX += child.width + gap;
      }
    }
  }
  onDailyQuest(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, QuestDailyMessageParser);
    if (parser != null) {
      this._data = parser?.quest ?? null;
      this._easyQuestCount = parser?.easyQuestCount ?? 0;
      this._hardQuestCount = parser?.hardQuestCount ?? 0;
      this.refreshContent();
    }
  }
  refreshContent() {
    if (this._container == null) return;
    this._container.findChildByName("caption_txt").caption =
      this._data != null
        ? this.getChainSpecificKey("chaincaption")
        : this.getText("landing.view.quest.currenttask.alldone.caption");
    this._container.findChildByName("info_txt").caption =
      this._data != null
        ? this.getChainSpecificKey("chaininfo")
        : this.getText("landing.view.quest.currenttask.alldone.info");
    this._container.findChildByName("accept_button").visible = this._data != null && !this._data.accepted;
    this._container.findChildByName("next_quest_region").visible =
      this._data != null && !this._data.accepted && (this._data.easy ? this._easyQuestCount : this._hardQuestCount) > 1;
    this._container.findChildByName("next_quest_txt").caption = this.getText(
      "landing.view.quest.nextquest." + (this._data != null && this._data.easy ? "easy" : "hard"),
    );
    this._container.findChildByName("title_txt").caption = this.getText(
      "landing.view.quest.title." + (this._data != null && this._data.accepted ? "accepted" : "notaccepted"),
    );
    HabboLandingView.positionAfterAndStretch(this._container, "title_txt", "hdr_line");
    this._container.findChildByName("cancel_quest_region").visible = this._data != null && this._data.accepted;
    this._container.findChildByName("current_quest_border").visible = this._data != null && this._data.accepted;
    if (this._data != null) {
      this._landingView?.localizationManager?.registerParameter(
        "landing.view.quest.currenttask",
        "task",
        this.getQuestName(),
      );
    }
    let difficultyContainer = this._container.findChildByName("difficulty_container");
    if (difficultyContainer != null) {
      let rightEdge = difficultyContainer.x + difficultyContainer.width;
      difficultyContainer.visible =
        this._data != null && !this._data.accepted && this._easyQuestCount > 0 && this._hardQuestCount > 0;
      this.setupDifficultyText("easy_region", this._data != null && !this._data.easy);
      this.setupDifficultyText("hard_region", this._data != null && this._data.easy);
      DailyQuestWidget.moveChildrenToRow(difficultyContainer, 5);
      difficultyContainer.width =
        difficultyContainer.findChildByName("hard_region").x + difficultyContainer.findChildByName("hard_region").width;
      difficultyContainer.x = rightEdge - difficultyContainer.width;
      let hdrLine = this._container.findChildByName("hdr_line");
      let headerLineRight = difficultyContainer.visible ? difficultyContainer.x - 5 : this._headerLineRightEdge;
      if (hdrLine != null) {
        hdrLine.width = headerLineRight - hdrLine.x;
      }
    }
  }
  setupDifficultyText(regionName, underlined) {
    let childByName = this._container?.findChildByName(regionName);
    let labelText = childByName?.findChildByName("label_txt");
    if (!(childByName == null || labelText == null)) {
      labelText.width = labelText.textWidth;
      labelText.underline = underlined;
      childByName.width = labelText.width;
    }
  }
  getChainSpecificKey(suffix) {
    return "${quests." + this._data?.campaignCode + "." + this._data?.chainCode + "." + suffix + "}";
  }
  getText(key) {
    return "${" + key + "}";
  }
  onGoButton = __name((mouseEvent) => {
    if (mouseEvent.type === WindowMouseEvent.CLICK) {
      this._landingView?.goToRoom();
    }
  }, "onGoButton");
  onEasyRegion = __name((mouseEvent) => {
    if (mouseEvent.type === WindowMouseEvent.CLICK) {
      this.sendGetDailyQuest(true);
    }
  }, "onEasyRegion");
  onHardRegion = __name((mouseEvent) => {
    if (mouseEvent.type === WindowMouseEvent.CLICK) {
      this.sendGetDailyQuest(false);
    }
  }, "onHardRegion");
  onAcceptButton = __name((mouseEvent) => {
    if (mouseEvent.type === WindowMouseEvent.CLICK && this._data != null) {
      this._landingView?.send(new ActivateQuestMessageComposer(this._data.id));
    }
  }, "onAcceptButton");
  onNextQuest = __name((mouseEvent) => {
    if (mouseEvent.type === WindowMouseEvent.CLICK && this._data != null) {
      this._index++;
      this.sendGetDailyQuest(this._data.easy);
    }
  }, "onNextQuest");
  onCancelQuest = __name((mouseEvent) => {
    if (mouseEvent.type === WindowMouseEvent.CLICK) {
      this._landingView?.send(new CancelQuestMessageComposer());
    }
  }, "onCancelQuest");
  sendGetDailyQuest(easy) {
    this._landingView?.send(new GetDailyQuestMessageComposer(easy, this._index));
  }
};
