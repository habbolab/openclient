var ChatReviewReporterFeedbackCtrl = class {
  constructor(habboHelp) {
    this._habboHelp = habboHelp;
    this._habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideTicketResolutionMessageEvent(this.onTicketResolved),
    );
    this._habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideTicketCreationResultMessageEvent(this.onCreateResult),
    );
  }
  static {
    __name(this, "ChatReviewReporterFeedbackCtrl");
  }
  _window = null;
  dispose() {
    this._habboHelp = null;
    this._window?.dispose();
    this._window = null;
  }
  get disposed() {
    return this._habboHelp == null;
  }
  show(localizationCode) {
    if (!this.enabled || this._habboHelp == null) return;
    this.prepare();
    this.setText("caption_txt", localizationCode, "caption");
    this.setText("body_txt", localizationCode, "body");
    this.setText("note_txt", localizationCode, "note");
    let childByName = this._window?.findChildByName("caption_txt");
    let childByName2 = this._window?.findChildByName("body_txt");
    if (childByName != null && childByName2 != null) {
      childByName2.y = childByName.y + childByName.textHeight + 5;
    }
    if (this._window != null) {
      this._window.visible = true;
    }
  }
  onTicketResolved = __name((messageEvent) => {
    this.show(messageEvent.getParser().localizationCode);
  }, "onTicketResolved");
  onCreateResult = __name((messageEvent) => {
    this.show(messageEvent.getParser().localizationCode);
  }, "onCreateResult");
  setText(windowName, localizationCode, textKey) {
    let habboHelp = this._habboHelp;
    let childByName = this._window?.findChildByName(windowName);
    if (habboHelp == null || childByName == null) return;
    let localizationKey = `guide.bully.request.reporter.${localizationCode}.${textKey}`;
    if (habboHelp.localization?.getLocalization(localizationKey, "") === "") {
      localizationKey = `guide.bully.request.reporter.${textKey}`;
    }
    childByName.caption = `\${${localizationKey}}`;
  }
  prepare() {
    if (!(this._window != null || this._habboHelp == null)) {
      this._window = this._habboHelp.getXmlWindow("chat_review_reporter_feedback");
      if (this._window != null) {
        this._window.procedure = this.windowProcedure;
        this._window.center();
      }
    }
  }
  windowProcedure = __name((windowEvent, target) => {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._window == null || this._window.disposed)) {
      if (target.name === "close_button" || target.name === "header_button_close") {
        this._window.visible = false;
      }
    }
  }, "windowProcedure");
  get enabled() {
    return this._habboHelp?.getBoolean("chatreviewreporterfeedbackctrl.enabled") ?? false;
  }
};
