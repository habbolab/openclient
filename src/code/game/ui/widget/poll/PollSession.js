var PollSession = class {
  constructor(id, pollWidget) {
    this._id = id;
    this._pollWidget = pollWidget;
  }
  static {
    __name(this, "PollSession");
  }
  _pollOfferDialog = null;
  _pollContentDialog = null;
  _endMessage = "";
  _disposed = false;
  get id() {
    return this._id;
  }
  get disposed() {
    return this._disposed;
  }
  start() {}
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._pollOfferDialog?.dispose();
      this._pollOfferDialog = null;
      this._pollContentDialog?.dispose();
      this._pollContentDialog = null;
      this._pollWidget = null;
    }
  }
  showOffer(headline, summary) {
    this.hideOffer();
    this._pollOfferDialog = new PollOfferDialog(this._id, headline, summary, this._pollWidget);
    this._pollOfferDialog.start();
  }
  hideOffer() {
    if (this._pollOfferDialog instanceof PollOfferDialog) {
      if (!this._pollOfferDialog.disposed) {
        this._pollOfferDialog.dispose();
      }
      this._pollOfferDialog = null;
    }
  }
  showContent(startMessage, endMessage, questions, npsPoll) {
    this.hideOffer();
    this.hideContent();
    this._endMessage = endMessage;
    this._pollContentDialog = new PollContentDialog(this._id, startMessage, questions, this._pollWidget, npsPoll);
    this._pollContentDialog.start();
  }
  hideContent() {
    if (this._pollContentDialog instanceof PollContentDialog) {
      if (!this._pollContentDialog.disposed) {
        this._pollContentDialog.dispose();
      }
      this._pollContentDialog = null;
    }
  }
  showThanks() {
    this._pollWidget?.windowManager?.alert("${poll_thanks_title}", this._endMessage, 0, (alertDialog, dialogEvent) => {
      alertDialog.dispose();
    });
  }
};
