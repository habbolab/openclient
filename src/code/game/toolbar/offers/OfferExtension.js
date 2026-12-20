var OfferExtension = class {
  static {
    __name(this, "OfferExtension");
  }
  _disposed = false;
  _window;
  _toolbar;
  _offerCenter;
  _list;
  constructor(toolbar, windowManagerComponent, assetLibraryCollection, catalog) {
    this._toolbar = toolbar;
    this._window = windowManagerComponent.buildFromXML(
      assetLibraryCollection.getAssetByName("offer_extension_xml")?.content,
    );
    if (this._window == null) throw new Error("Failed to construct offer extension from XML.");
    this._window.procedure = this.windowProcedure;
    this._window.visible = false;
    this._list = this._window.findChildByName("list");
    this._offerCenter = catalog.getOfferCenter(this);
    toolbar.extensionView?.attachExtension(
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
  indicateVideoAvailable(available) {
    if (this._window == null) return;
    this._window.visible ||= available;
    let childByName = this._window.findChildByName("start_video");
    if (childByName != null) {
      childByName.visible = available;
      if (this._offerCenter?.showingVideo) {
        childByName.disable();
        childByName.color = 10066329;
      } else {
        childByName.enable();
        childByName.color = 12932417;
      }
    }
    this.refresh();
  }
  windowProcedure = __name((event, window) => {
    if (event.type === WindowMouseEvent.CLICK)
      switch (window.name) {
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
      let firstItem = this._list.getListItemAt(0);
      let secondItem = this._list.getListItemAt(1);
      this._window.visible = (firstItem?.visible ?? false) || (secondItem?.visible ?? false);
    }
    this._toolbar?.extensionView?.refreshItemWindow();
  }
};
