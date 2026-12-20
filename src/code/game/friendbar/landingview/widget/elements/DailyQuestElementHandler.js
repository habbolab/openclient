var DailyQuestElementHandler = class DailyQuestElementHandler {
  static {
    __name(this, "DailyQuestElementHandler");
  }
  _landingView = null;
  _window = null;
  _container = null;
  _data = null;
  _easyQuestCount = 0;
  _hardQuestCount = 0;
  _index = 0;
  _floating = false;
  _disposed = false;
  initialize(landingView, windowModel, params, genericWidget) {
    this._landingView = landingView;
    this._window = windowModel;
    this._container = windowModel;
    if (params.length > 2) {
      this._floating = params[2] === "true";
    }
    if (params.length > 3) {
      windowModel.x = Number.parseInt(params[3] ?? "0");
    }
    if (params.length > 4) {
      windowModel.y = Number.parseInt(params[4] ?? "0");
    }
    landingView.communicationManager?.addHabboConnectionMessageEvent(
      new QuestDailyMessageEvent((event) => {
        this.onDailyQuest(event);
      }),
    );
    this._container.findChildByName("accept_button").procedure = this.onAcceptButton;
    this._container.findChildByName("go_button").procedure = this.onGoButton;
    this._container.findChildByName("next_quest_region").procedure = this.onNextQuest;
    this._container.findChildByName("cancel_quest_region").procedure = this.onCancelQuest;
    this._container.findChildByName("easy_region").procedure = this.onEasyRegion;
    this._container.findChildByName("hard_region").procedure = this.onHardRegion;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    this._landingView = null;
    this._window = null;
    this._container = null;
    this._disposed = true;
  }
  isFloating(e) {
    return this._floating;
  }
  refresh() {
    this._index = 0;
    this._landingView?.send(new GetDailyQuestMessageComposer(true, 0));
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
    this._container.findChildByName("accept_button").visible = this._data != null && !this._data.accepted;
    this._container.findChildByName("next_quest_region").visible =
      this._data != null && !this._data.accepted && (this._data.easy ? this._easyQuestCount : this._hardQuestCount) > 1;
    this._container.findChildByName("next_quest_txt").caption = this.getText(
      "landing.view.quest.nextquest." + (this._data != null && this._data.easy ? "easy" : "hard"),
    );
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
      DailyQuestElementHandler.moveChildrenToRow(difficultyContainer, 5);
      difficultyContainer.width =
        difficultyContainer.findChildByName("hard_region").x + difficultyContainer.findChildByName("hard_region").width;
      difficultyContainer.x = rightEdge - difficultyContainer.width;
    }
  }
  setupDifficultyText(regionName, underline) {
    let childByName = this._container?.findChildByName(regionName);
    let labelText = childByName?.findChildByName("label_txt");
    if (!(childByName == null || labelText == null)) {
      labelText.width = labelText.textWidth;
      labelText.underline = underline;
      childByName.width = labelText.width;
    }
  }
  getChainSpecificKey(key) {
    return "${quests." + this._data?.campaignCode + "." + this._data?.chainCode + "." + key + "}";
  }
  getText(key) {
    return "${" + key + "}";
  }
  getQuestName() {
    return this._data == null ? "" : "${" + this._data.getQuestLocalizationKey() + ".name}";
  }
  onGoButton = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._landingView?.goToRoom();
    }
  }, "onGoButton");
  onEasyRegion = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.sendGetDailyQuest(true);
    }
  }, "onEasyRegion");
  onHardRegion = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.sendGetDailyQuest(false);
    }
  }, "onHardRegion");
  onAcceptButton = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK && this._data != null) {
      this._landingView?.send(new ActivateQuestMessageComposer(this._data.id));
    }
  }, "onAcceptButton");
  onNextQuest = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK && this._data != null) {
      this._index++;
      this.sendGetDailyQuest(this._data.easy);
    }
  }, "onNextQuest");
  onCancelQuest = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._landingView?.send(new CancelQuestMessageComposer());
    }
  }, "onCancelQuest");
  sendGetDailyQuest(easy) {
    this._landingView?.send(new GetDailyQuestMessageComposer(easy, this._index));
  }
  static moveChildrenToRow(container, gap) {
    let offsetX = 0;
    for (let i = 0; i < container.numChildren; i++) {
      let child = container.getChildAt(i);
      if (child != null) {
        child.x = offsetX;
        offsetX += child.width + gap;
      }
    }
  }
};
