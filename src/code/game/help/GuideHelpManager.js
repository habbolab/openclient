var GuideHelpManager = class {
  constructor(habboHelp) {
    this._habboHelp = habboHelp;
    this._helpController = new HelpController(this);
    this._guideSessionController = new GuideSessionController(this);
    this._chatReviewReporterFeedbackCtrl = new ChatReviewReporterFeedbackCtrl(this._habboHelp);
    this._habboHelp.communicationManager?.addHabboConnectionMessageEvent(
      new RoomEntryInfoMessageEvent(this.onRoomEnter),
    );
  }
  static {
    __name(this, "GuideHelpManager");
  }
  _helpController;
  _guideSessionController;
  _chatReviewReporterFeedbackCtrl;
  _disposed = false;
  _tourPopupOpened = false;
  _popupDelayTimer = null;
  get habboHelp() {
    return this._habboHelp;
  }
  dispose() {
    if (!this._disposed) {
      this._helpController?.dispose();
      this._helpController = null;
      this._guideSessionController?.dispose();
      this._guideSessionController = null;
      this._chatReviewReporterFeedbackCtrl?.dispose();
      this._chatReviewReporterFeedbackCtrl = null;
      if (this._popupDelayTimer != null) {
        clearTimeout(this._popupDelayTimer);
        this._popupDelayTimer = null;
      }
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  showGuideTool() {
    this._guideSessionController?.showGuideTool();
  }
  showPendingTicket(pendingGuideTicket) {
    this._helpController?.showPendingTicket(pendingGuideTicket);
  }
  createHelpRequest(ticketType) {
    this._guideSessionController?.createHelpRequest(ticketType);
  }
  openReportWindow() {
    this._guideSessionController?.openReportWindow();
  }
  showFeedback(localizationCode) {
    this._chatReviewReporterFeedbackCtrl?.show(localizationCode);
  }
  openTourPopup() {
    this._helpController?.openTourPopup();
    this._tourPopupOpened = true;
  }
  onHabboToolbarEvent(toolbarEvent) {
    if (toolbarEvent.type === HabboToolbarEvent.TOOLBAR_CLICK)
      switch (toolbarEvent.iconId) {
        case HabboToolbarIconEnum.HELP:
          this._habboHelp.toggleNewHelpWindow();
          break;
        case HabboToolbarIconEnum.GUIDE:
          this.showGuideTool();
          break;
      }
  }
  onRoomEnter = __name(() => {
    if (
      !this._habboHelp.newUserTourEnabled ||
      !this._habboHelp.newIdentity ||
      this._tourPopupOpened ||
      this._habboHelp.sessionDataManager?.isRealNoob
    )
      return;
    let tourPopupDelay = this.getTourPopupDelay();
    this._popupDelayTimer = setTimeout(() => {
      if (!this._disposed) {
        this._habboHelp.tracking?.trackEventLog("Help", "", "tour.new_user.show", "", tourPopupDelay);
        this._habboHelp.trackGoogle("newbieTourWindow", "timer_popupShown");
        this.openTourPopup();
      }
    }, tourPopupDelay);
    this._habboHelp.tracking?.trackEventLog("Help", "", "tour.new_user.create", "", tourPopupDelay);
    this._habboHelp.trackGoogle("newbieTourWindow", "timer_popupCreated");
  }, "onRoomEnter");
  getTourPopupDelay() {
    return this._habboHelp.getInteger("guide.help.new.user.tour.popup.delay", 30) * 1e3;
  }
};
