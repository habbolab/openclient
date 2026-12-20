var PollSession = class {
  constructor(e, pollWidget) {
    this._id = e;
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
  showOffer(e, t) {
    this.hideOffer();
    this._pollOfferDialog = new PollOfferDialog(this._id, e, t, this._pollWidget);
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
  showContent(e, endMessage, r, a) {
    this.hideOffer();
    this.hideContent();
    this._endMessage = endMessage;
    this._pollContentDialog = new PollContentDialog(this._id, e, r, this._pollWidget, a);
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
    this._pollWidget?.windowManager?.alert("${poll_thanks_title}", this._endMessage, 0, (e, t) => {
      e.dispose();
    });
  }
};
