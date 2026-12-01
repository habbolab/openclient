var DailyQuestWidget = class DailyQuestWidget {
  constructor(e) {
    this._landingView = e;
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
  set configurationCode(e) {
    this._configurationCode = e;
  }
  set slot(e) {
    this._slot = e;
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
      new QuestDailyMessageEvent((t) => {
        this.onDailyQuest(t);
      }),
    );
    this._container.findChildByName("accept_button").procedure = this.onAcceptButton;
    this._container.findChildByName("go_button").procedure = this.onGoButton;
    this._container.findChildByName("next_quest_region").procedure = this.onNextQuest;
    this._container.findChildByName("cancel_quest_region").procedure = this.onCancelQuest;
    this._container.findChildByName("easy_region").procedure = this.onEasyRegion;
    this._container.findChildByName("hard_region").procedure = this.onHardRegion;
    let e = this._container.findChildByName("hdr_line");
    this._headerLineRightEdge = (e?.x ?? 0) + (e?.width ?? 0);
    GenericWidget.configureLayout(this._landingView, this._slot, this._configurationCode, this._container);
  }
  refresh() {
    this._index = 0;
    this._landingView?.send(new GetDailyQuestMessageComposer(true, 0));
  }
  getQuestName() {
    return this._data == null ? "" : "${" + this._data.getQuestLocalizationKey() + ".name}";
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
    let e = this._container.findChildByName("difficulty_container");
    if (e != null) {
      let t = e.x + e.width;
      e.visible = this._data != null && !this._data.accepted && this._easyQuestCount > 0 && this._hardQuestCount > 0;
      this.setupDifficultyText("easy_region", this._data != null && !this._data.easy);
      this.setupDifficultyText("hard_region", this._data != null && this._data.easy);
      DailyQuestWidget.moveChildrenToRow(e, 5);
      e.width = e.findChildByName("hard_region").x + e.findChildByName("hard_region").width;
      e.x = t - e.width;
      let r = this._container.findChildByName("hdr_line");
      let a = e.visible ? e.x - 5 : this._headerLineRightEdge;
      if (r != null) {
        r.width = a - r.x;
      }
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
};
