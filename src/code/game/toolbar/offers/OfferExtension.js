var OfferExtension = class {
  static {
    __name(this, "OfferExtension");
  }
  _disposed = false;
  _window;
  _toolbar;
  _offerCenter;
  _list;
  constructor(e, t, r, a) {
    this._toolbar = e;
    this._window = t.buildFromXML(r.getAssetByName("offer_extension_xml")?.content);
    if (this._window == null) throw new Error("Failed to construct offer extension from XML.");
    this._window.procedure = this.windowProcedure;
    this._window.visible = false;
    this._list = this._window.findChildByName("list");
    this._offerCenter = a.getOfferCenter(this);
    e.extensionView?.attachExtension(
      ToolbarDisplayExtensionIds.VIDEO_OFFERS,
      this.window,
      ExtensionFixedSlotsEnum.SLOT_OFFERS,
    );
    this.refresh();
  }
  get disposed() {
    return this._disposed;
  }
  get window() {
    if (this._window == null) throw new Error("Offer extension window is not available.");
    return this._window;
  }
  dispose() {
    if (!this._disposed) {
      this._list = null;
      this._window?.dispose();
      this._window = null;
      this._offerCenter = null;
      this._toolbar = null;
      this._disposed = true;
    }
  }
  indicateRewards() {
    if (this._window != null) {
      this._window.visible = true;
      this._window.findChildByName("check_rewards").visible = true;
      this.refresh();
    }
  }
  indicateVideoAvailable(e) {
    if (this._window == null) return;
    this._window.visible ||= e;
    let t = this._window.findChildByName("start_video");
    if (t != null) {
      t.visible = e;
      if (this._offerCenter?.showingVideo) {
        t.disable();
        t.color = 10066329;
      } else {
        t.enable();
        t.color = 12932417;
      }
    }
    this.refresh();
  }
  windowProcedure = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "start_video":
          this._offerCenter?.showVideo();
          break;
        case "check_rewards":
          this._offerCenter?.showRewards();
          break;
      }
  }, "windowProcedure");
  refresh() {
    this._list?.arrangeListItems();
    if (this._window != null && this._list != null) {
      let e = this._list.getListItemAt(0);
      let t = this._list.getListItemAt(1);
      this._window.visible = (e?.visible ?? false) || (t?.visible ?? false);
    }
    this._toolbar?.extensionView?.refreshItemWindow();
  }
};
