var HelpController = class {
  constructor(e) {
    this._guideHelp = e;
    this._habboHelp = this._guideHelp?.habboHelp ?? null;
  }
  static {
    __name(this, "HelpController");
  }
  _disposed = false;
  _helpModalDialog = null;
  _tourPopup = null;
  _tourPopupShowTime = 0;
  _pendingRequestWindow = null;
  _habboHelp;
  dispose() {
    if (!this._disposed) {
      this.closeWindow();
      this.closeTourPopup();
      this._pendingRequestWindow?.dispose();
      this._pendingRequestWindow = null;
      this._habboHelp = null;
      this._guideHelp = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  closeWindow() {
    this._helpModalDialog?.dispose();
    this._helpModalDialog = null;
  }
  openTourPopup() {
    if (!(this._tourPopup != null || this._disposed)) {
      if (this._habboHelp != null) {
        this._tourPopupShowTime = getTimer();
        this._tourPopup = this._habboHelp.getXmlWindow("welcome_tour_popup");
        if (this._tourPopup != null) {
          this._tourPopup.center();
          this._tourPopup.y *= 0.25;
          this._tourPopup.procedure = this.tourPopupEventProcedure;
        }
      }
    }
  }
  showPendingTicket(e) {
    if (this._habboHelp == null) return;
    let t = "";
    if (e.isGuide) t = "pending_guide_session";
    else
      switch (e.type) {
        case GuideTicketType.NEW_USER_TOUR:
        case GuideTicketType.USER_TOUR:
          t = "pending_tour_request";
          break;
        case GuideTicketType.INSTRUCTIONS:
          t = "pending_instructions_request";
          break;
        case GuideTicketType.BULLY_REPORT:
          t = "pending_bully_request";
          break;
        default:
          return;
      }
    this._pendingRequestWindow = this._habboHelp.getXmlWindow(t);
    if (
      this._pendingRequestWindow != null &&
      (this._pendingRequestWindow.center(),
      (this._pendingRequestWindow.procedure = this.onPendingReuqestEvent),
      !e.isGuide)
    )
      switch (e.type) {
        case GuideTicketType.INSTRUCTIONS:
          this._pendingRequestWindow.findChildByName("description").caption = e.description ?? "";
          (this._pendingRequestWindow.findChildByName("timestamp")?.widget).timeStamp = Date.now() - e.secondsAgo * 1e3;
          break;
        case GuideTicketType.BULLY_REPORT:
          this._pendingRequestWindow.findChildByName("user_name").caption = e.otherPartyName ?? "";
          (this._pendingRequestWindow.findChildByName("user_avatar")?.widget).figure = e.otherPartyFigure ?? "";
          (this._pendingRequestWindow.findChildByName("timestamp")?.widget).timeStamp = Date.now() - e.secondsAgo * 1e3;
          this._habboHelp.localization?.registerParameter("guide.pending.bully.room", "room", e.roomName ?? "");
          break;
      }
  }
  openWindow() {
    if (!(this._helpModalDialog != null || this._disposed)) {
      if (this._habboHelp != null) {
        this._helpModalDialog = this._habboHelp.getModalXmlWindow("main_help");
        if (this._helpModalDialog?.rootWindow) {
          this._helpModalDialog.rootWindow.procedure = this.windowEventProcedure;
        }
      }
    }
  }
  windowEventProcedure = __name((e, t) => {
    if (this._disposed || e.type !== WindowMouseEvent.CLICK) return;
    let r = this._habboHelp;
    if (r != null)
      switch (t.name) {
        case "header_button_close":
          this.closeWindow();
          break;
        case "tour_button":
          this._guideHelp?.createHelpRequest(r.newIdentity ? GuideTicketType.NEW_USER_TOUR : GuideTicketType.USER_TOUR);
          r.trackGoogle("helpWindow", "click_userTour");
          this.closeWindow();
          break;
        case "bully_button":
          this.closeWindow();
          r.toggleNewHelpWindow();
          r.trackGoogle("helpWindow", "click_reportBully");
          break;
        case "instructions_button":
          this._guideHelp?.createHelpRequest(GuideTicketType.INSTRUCTIONS);
          r.trackGoogle("helpWindow", "click_instructions");
          this.closeWindow();
          break;
        case "self_help_link":
          HabboWebTools.openWebPage(r.getProperty("zendesk.url"), "habboMain");
          r.trackGoogle("helpWindow", "click_selfHelp");
          this.closeWindow();
          break;
        case "habboway_link":
          if (r.getBoolean("habboway.enabled")) {
            r.showHabboWay();
          } else {
            HabboWebTools.openWebPage(r.getProperty("habboway.url"), "habboMain");
          }
          r.trackGoogle("helpWindow", "click_habboWay");
          this.closeWindow();
          break;
        case "safetybooklet_link":
          r.showSafetyBooklet();
          r.trackGoogle("helpWindow", "click_showSafetyBooklet");
          this.closeWindow();
          break;
        case "emergency_button": {
          if (this._helpModalDialog?.rootWindow?.findChildByName("leave_room")?.isSelected) {
            r.sendMessage(new QuitMessageComposer());
          }
          this.closeWindow();
          r.startEmergencyRequest();
          r.trackGoogle("helpWindow", "click_emergency");
          break;
        }
      }
  }, "windowEventProcedure");
  closeTourPopup() {
    this._tourPopup?.dispose();
    this._tourPopup = null;
  }
  tourPopupEventProcedure = __name((e, t) => {
    if (this._disposed || e.type !== WindowMouseEvent.CLICK) return;
    let r = this._habboHelp;
    if (r == null) return;
    let a = Math.trunc((this._tourPopupShowTime - getTimer()) / 1e3);
    switch (t.name) {
      case "refuse_tour":
        r.tracking?.trackEventLog("Help", "", "tour.new_user.cancel", "", a);
        r.trackGoogle("newbieTourWindow", "click_refuseTour");
        this.closeTourPopup();
        break;
      case "header_button_close":
        r.tracking?.trackEventLog("Help", "", "tour.new_user.dismiss", "", a);
        r.trackGoogle("newbieTourWindow", "click_closeWindow");
        this.closeTourPopup();
        break;
      case "take_tour":
        this._guideHelp?.createHelpRequest(GuideTicketType.NEW_USER_TOUR);
        r.tracking?.trackEventLog("Help", "", "tour.new_user.accept", "", a);
        r.trackGoogle("newbieTourWindow", "click_acceptTour");
        this.closeTourPopup();
        break;
    }
  }, "tourPopupEventProcedure");
  onPendingReuqestEvent = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "header_button_close":
        case "close_button":
          this._pendingRequestWindow?.dispose();
          this._pendingRequestWindow = null;
          break;
      }
  }, "onPendingReuqestEvent");
};
