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
  initialize(landingView, windowModel, r, genericWidget) {
    this._landingView = landingView;
    this._window = windowModel;
    this._container = windowModel;
    if (r.length > 2) {
      this._floating = r[2] === "true";
    }
    if (r.length > 3) {
      windowModel.x = Number.parseInt(r[3] ?? "0");
    }
    if (r.length > 4) {
      windowModel.y = Number.parseInt(r[4] ?? "0");
    }
    landingView.communicationManager?.addHabboConnectionMessageEvent(
      new QuestDailyMessageEvent((s) => {
        this.onDailyQuest(s);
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
    let t = ClassUtils.getParserAs(messageEvent, QuestDailyMessageParser);
    if (t != null) {
      this._data = t?.quest ?? null;
      this._easyQuestCount = t?.easyQuestCount ?? 0;
      this._hardQuestCount = t?.hardQuestCount ?? 0;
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
    let childByName = this._container.findChildByName("difficulty_container");
    if (childByName != null) {
      let t = childByName.x + childByName.width;
      childByName.visible =
        this._data != null && !this._data.accepted && this._easyQuestCount > 0 && this._hardQuestCount > 0;
      this.setupDifficultyText("easy_region", this._data != null && !this._data.easy);
      this.setupDifficultyText("hard_region", this._data != null && this._data.easy);
      DailyQuestElementHandler.moveChildrenToRow(childByName, 5);
      childByName.width =
        childByName.findChildByName("hard_region").x + childByName.findChildByName("hard_region").width;
      childByName.x = t - childByName.width;
    }
  }
  setupDifficultyText(e, t) {
    let childByName = this._container?.findChildByName(e);
    let childByName2 = childByName?.findChildByName("label_txt");
    if (!(childByName == null || childByName2 == null)) {
      childByName2.width = childByName2.textWidth;
      childByName2.underline = t;
      childByName.width = childByName2.width;
    }
  }
  getChainSpecificKey(e) {
    return "${quests." + this._data?.campaignCode + "." + this._data?.chainCode + "." + e + "}";
  }
  getText(e) {
    return "${" + e + "}";
  }
  getQuestName() {
    return this._data == null ? "" : "${" + this._data.getQuestLocalizationKey() + ".name}";
  }
  onGoButton = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._landingView?.goToRoom();
    }
  }, "onGoButton");
  onEasyRegion = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.sendGetDailyQuest(true);
    }
  }, "onEasyRegion");
  onHardRegion = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.sendGetDailyQuest(false);
    }
  }, "onHardRegion");
  onAcceptButton = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._data != null) {
      this._landingView?.send(new ActivateQuestMessageComposer(this._data.id));
    }
  }, "onAcceptButton");
  onNextQuest = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._data != null) {
      this._index++;
      this.sendGetDailyQuest(this._data.easy);
    }
  }, "onNextQuest");
  onCancelQuest = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._landingView?.send(new CancelQuestMessageComposer());
    }
  }, "onCancelQuest");
  sendGetDailyQuest(e) {
    this._landingView?.send(new GetDailyQuestMessageComposer(e, this._index));
  }
  static moveChildrenToRow(e, t) {
    let r = 0;
    for (let i = 0; i < e.numChildren; i++) {
      let s = e.getChildAt(i);
      if (s != null) {
        s.x = r;
        r += s.width + t;
      }
    }
  }
};
