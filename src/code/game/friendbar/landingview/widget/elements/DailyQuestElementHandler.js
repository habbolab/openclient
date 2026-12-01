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
  initialize(e, t, r, a) {
    this._landingView = e;
    this._window = t;
    this._container = t;
    if (r.length > 2) {
      this._floating = r[2] === "true";
    }
    if (r.length > 3) {
      t.x = Number.parseInt(r[3] ?? "0");
    }
    if (r.length > 4) {
      t.y = Number.parseInt(r[4] ?? "0");
    }
    e.communicationManager?.addHabboConnectionMessageEvent(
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
  onDailyQuest(e) {
    let t = ClassUtils.getParserAs(e, QuestDailyMessageParser);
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
    let e = this._container.findChildByName("difficulty_container");
    if (e != null) {
      let t = e.x + e.width;
      e.visible = this._data != null && !this._data.accepted && this._easyQuestCount > 0 && this._hardQuestCount > 0;
      this.setupDifficultyText("easy_region", this._data != null && !this._data.easy);
      this.setupDifficultyText("hard_region", this._data != null && this._data.easy);
      DailyQuestElementHandler.moveChildrenToRow(e, 5);
      e.width = e.findChildByName("hard_region").x + e.findChildByName("hard_region").width;
      e.x = t - e.width;
    }
  }
  setupDifficultyText(e, t) {
    let r = this._container?.findChildByName(e);
    let a = r?.findChildByName("label_txt");
    if (!(r == null || a == null)) {
      a.width = a.textWidth;
      a.underline = t;
      r.width = a.width;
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
    for (let a = 0; a < e.numChildren; a++) {
      let s = e.getChildAt(a);
      if (s != null) {
        s.x = r;
        r += s.width + t;
      }
    }
  }
};
