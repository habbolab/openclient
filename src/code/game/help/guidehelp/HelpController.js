var HelpController = class {
  constructor(guideHelp) {
    this._guideHelp = guideHelp;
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
  showPendingTicket(pendingGuideTicket) {
    if (this._habboHelp == null) return;
    let windowName = "";
    if (pendingGuideTicket.isGuide) windowName = "pending_guide_session";
    else
      switch (pendingGuideTicket.type) {
        case GuideTicketType.NEW_USER_TOUR:
        case GuideTicketType.USER_TOUR:
          windowName = "pending_tour_request";
          break;
        case GuideTicketType.INSTRUCTIONS:
          windowName = "pending_instructions_request";
          break;
        case GuideTicketType.BULLY_REPORT:
          windowName = "pending_bully_request";
          break;
        default:
          return;
      }
    this._pendingRequestWindow = this._habboHelp.getXmlWindow(windowName);
    if (
      this._pendingRequestWindow != null &&
      (this._pendingRequestWindow.center(),
      (this._pendingRequestWindow.procedure = this.onPendingReuqestEvent),
      !pendingGuideTicket.isGuide)
    )
      switch (pendingGuideTicket.type) {
        case GuideTicketType.INSTRUCTIONS:
          this._pendingRequestWindow.findChildByName("description").caption = pendingGuideTicket.description ?? "";
          (this._pendingRequestWindow.findChildByName("timestamp")?.widget).timeStamp =
            Date.now() - pendingGuideTicket.secondsAgo * 1e3;
          break;
        case GuideTicketType.BULLY_REPORT:
          this._pendingRequestWindow.findChildByName("user_name").caption = pendingGuideTicket.otherPartyName ?? "";
          (this._pendingRequestWindow.findChildByName("user_avatar")?.widget).figure =
            pendingGuideTicket.otherPartyFigure ?? "";
          (this._pendingRequestWindow.findChildByName("timestamp")?.widget).timeStamp =
            Date.now() - pendingGuideTicket.secondsAgo * 1e3;
          this._habboHelp.localization?.registerParameter(
            "guide.pending.bully.room",
            "room",
            pendingGuideTicket.roomName ?? "",
          );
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
  windowEventProcedure = __name((windowEvent, windowModel) => {
    if (this._disposed || windowEvent.type !== WindowMouseEvent.CLICK) return;
    let habboHelp = this._habboHelp;
    if (habboHelp != null)
      switch (windowModel.name) {
        case "header_button_close":
          this.closeWindow();
          break;
        case "tour_button":
          this._guideHelp?.createHelpRequest(
            habboHelp.newIdentity ? GuideTicketType.NEW_USER_TOUR : GuideTicketType.USER_TOUR,
          );
          habboHelp.trackGoogle("helpWindow", "click_userTour");
          this.closeWindow();
          break;
        case "bully_button":
          this.closeWindow();
          habboHelp.toggleNewHelpWindow();
          habboHelp.trackGoogle("helpWindow", "click_reportBully");
          break;
        case "instructions_button":
          this._guideHelp?.createHelpRequest(GuideTicketType.INSTRUCTIONS);
          habboHelp.trackGoogle("helpWindow", "click_instructions");
          this.closeWindow();
          break;
        case "self_help_link":
          HabboWebTools.openWebPage(habboHelp.getProperty("zendesk.url"), "habboMain");
          habboHelp.trackGoogle("helpWindow", "click_selfHelp");
          this.closeWindow();
          break;
        case "habboway_link":
          if (habboHelp.getBoolean("habboway.enabled")) {
            habboHelp.showHabboWay();
          } else {
            HabboWebTools.openWebPage(habboHelp.getProperty("habboway.url"), "habboMain");
          }
          habboHelp.trackGoogle("helpWindow", "click_habboWay");
          this.closeWindow();
          break;
        case "safetybooklet_link":
          habboHelp.showSafetyBooklet();
          habboHelp.trackGoogle("helpWindow", "click_showSafetyBooklet");
          this.closeWindow();
          break;
        case "emergency_button": {
          if (this._helpModalDialog?.rootWindow?.findChildByName("leave_room")?.isSelected) {
            habboHelp.sendMessage(new QuitMessageComposer());
          }
          this.closeWindow();
          habboHelp.startEmergencyRequest();
          habboHelp.trackGoogle("helpWindow", "click_emergency");
          break;
        }
      }
  }, "windowEventProcedure");
  closeTourPopup() {
    this._tourPopup?.dispose();
    this._tourPopup = null;
  }
  tourPopupEventProcedure = __name((windowEvent, windowModel) => {
    if (this._disposed || windowEvent.type !== WindowMouseEvent.CLICK) return;
    let habboHelp = this._habboHelp;
    if (habboHelp == null) return;
    let elapsedSeconds = Math.trunc((this._tourPopupShowTime - getTimer()) / 1e3);
    switch (windowModel.name) {
      case "refuse_tour":
        habboHelp.tracking?.trackEventLog("Help", "", "tour.new_user.cancel", "", elapsedSeconds);
        habboHelp.trackGoogle("newbieTourWindow", "click_refuseTour");
        this.closeTourPopup();
        break;
      case "header_button_close":
        habboHelp.tracking?.trackEventLog("Help", "", "tour.new_user.dismiss", "", elapsedSeconds);
        habboHelp.trackGoogle("newbieTourWindow", "click_closeWindow");
        this.closeTourPopup();
        break;
      case "take_tour":
        this._guideHelp?.createHelpRequest(GuideTicketType.NEW_USER_TOUR);
        habboHelp.tracking?.trackEventLog("Help", "", "tour.new_user.accept", "", elapsedSeconds);
        habboHelp.trackGoogle("newbieTourWindow", "click_acceptTour");
        this.closeTourPopup();
        break;
    }
  }, "tourPopupEventProcedure");
  onPendingReuqestEvent = __name((windowEvent, windowModel) => {
    if (windowEvent.type === WindowMouseEvent.CLICK)
      switch (windowModel.name) {
        case "header_button_close":
        case "close_button":
          this._pendingRequestWindow?.dispose();
          this._pendingRequestWindow = null;
          break;
      }
  }, "onPendingReuqestEvent");
};
