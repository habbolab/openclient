var ChatReviewReporterFeedbackCtrl = class {
  constructor(e) {
    this._habboHelp = e;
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
  show(e) {
    if (!this.enabled || this._habboHelp == null) return;
    this.prepare();
    this.setText("caption_txt", e, "caption");
    this.setText("body_txt", e, "body");
    this.setText("note_txt", e, "note");
    let t = this._window?.findChildByName("caption_txt");
    let r = this._window?.findChildByName("body_txt");
    if (t != null && r != null) {
      r.y = t.y + t.textHeight + 5;
    }
    if (this._window != null) {
      this._window.visible = true;
    }
  }
  onTicketResolved = __name((e) => {
    this.show(e.getParser().localizationCode);
  }, "onTicketResolved");
  onCreateResult = __name((e) => {
    this.show(e.getParser().localizationCode);
  }, "onCreateResult");
  setText(e, t, r) {
    let a = this._habboHelp;
    let s = this._window?.findChildByName(e);
    if (a == null || s == null) return;
    let o = `guide.bully.request.reporter.${t}.${r}`;
    if (a.localization?.getLocalization(o, "") === "") {
      o = `guide.bully.request.reporter.${r}`;
    }
    s.caption = `\${${o}}`;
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
  windowProcedure = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._window == null || this._window.disposed)) {
      if (t.name === "close_button" || t.name === "header_button_close") {
        this._window.visible = false;
      }
    }
  }, "windowProcedure");
  get enabled() {
    return this._habboHelp?.getBoolean("chatreviewreporterfeedbackctrl.enabled") ?? false;
  }
};
