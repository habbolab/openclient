var PollOfferDialog = class PollOfferDialog {
  constructor(e, t, r, widget) {
    this._id = e;
    this._widget = widget;
    let assetByName = this._widget?.assets?.getAssetByName("poll_offer");
    if (
      assetByName?.content == null ||
      ((this._window = this._widget?.windowManager?.buildFromXML(assetByName.content)), this._window == null)
    )
      return;
    this._window.center();
    this._window.findChildByName("poll_offer_button_ok")?.addEventListener(WindowMouseEvent.CLICK, this.onOk);
    this._window.findChildByName("poll_offer_button_cancel")?.addEventListener(WindowMouseEvent.CLICK, this.onCancel);
    this._window.findChildByName("poll_offer_button_later")?.addEventListener(WindowMouseEvent.CLICK, this.onLater);
    this._window.findChildByName("header_button_close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    let l;
    let childByName = this._window.findChildByName("poll_offer_headline");
    if (childByName != null) {
      childByName.text = t;
      l = this._window.findChildByName("poll_offer_headline_wrapper");
      if (l != null) {
        this._window.height += l.scrollableRegion.height - l.visibleRegion.height;
      }
    }
    let childByName2 = this._window.findChildByName("poll_offer_summary");
    if (childByName2 != null) {
      childByName2.text = r;
      l = this._window.findChildByName("poll_offer_summary_wrapper");
      if (l != null) {
        this._window.height += l.scrollableRegion.height - l.visibleRegion.height;
      }
    }
  }
  static {
    __name(this, "PollOfferDialog");
  }
  static OK = "POLL_OFFER_STATE_OK";
  static CANCEL = "POLL_OFFER_STATE_CANCEL";
  static UNKNOWN = "POLL_OFFER_STATE_UNKNOWN";
  _disposed = false;
  _window = null;
  _state = PollOfferDialog.UNKNOWN;
  get disposed() {
    return this._disposed;
  }
  get state() {
    return this._state;
  }
  start() {}
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._window?.dispose();
      this._window = null;
      this._widget = null;
    }
  }
  onOk = __name((e) => {
    if (this._state === PollOfferDialog.UNKNOWN) {
      this._state = PollOfferDialog.OK;
      this._widget?.messageListener?.processWidgetMessage(
        new RoomWidgetPollMessage(RoomWidgetPollMessage.START, this._id),
      );
    }
  }, "onOk");
  onCancel = __name((e) => {
    if (this._state === PollOfferDialog.UNKNOWN) {
      this._state = PollOfferDialog.CANCEL;
      this._widget?.messageListener?.processWidgetMessage(
        new RoomWidgetPollMessage(RoomWidgetPollMessage.REJECT, this._id),
      );
      this._widget?.pollCancelled(this._id);
    }
  }, "onCancel");
  onLater = __name((e) => {
    if (this._state === PollOfferDialog.UNKNOWN) {
      this._state = PollOfferDialog.CANCEL;
      this._widget?.pollCancelled(this._id);
    }
  }, "onLater");
  onClose = __name((e) => {
    if (this._state === PollOfferDialog.UNKNOWN) {
      this._state = PollOfferDialog.CANCEL;
      this._widget?.messageListener?.processWidgetMessage(
        new RoomWidgetPollMessage(RoomWidgetPollMessage.REJECT, this._id),
      );
      this._widget?.pollCancelled(this._id);
    }
  }, "onClose");
};
