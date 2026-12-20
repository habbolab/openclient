var CitizenshipVipQuestsPromoExtension = class {
  static {
    __name(this, "CitizenshipVipQuestsPromoExtension");
  }
  _windowManager;
  _assets;
  _events;
  _localization;
  _connection;
  _extensionView;
  _view = null;
  _disposed = false;
  _expanded = true;
  _originalHeight = 216;
  _vipQuestsCampaignName;
  _promoEnabledEvent = null;
  constructor(toolbar, windowManager, assets, events, localization, connection) {
    this._windowManager = windowManager;
    this._assets = assets;
    this._events = events;
    this._localization = localization;
    this._connection = connection;
    this._extensionView = toolbar.extensionView;
    this._promoEnabledEvent = new CitizenshipVipOfferPromoEnabledEvent(this.onCitizenshipQuestPromoEnabled);
    this._connection.addMessageEvent(this._promoEnabledEvent);
    this._vipQuestsCampaignName = toolbar.getProperty("citizenship.vip.tutorial.quest.campaign.name");
  }
  dispose() {
    if (!this._disposed) {
      if (this._connection != null && this._promoEnabledEvent != null) {
        this._connection.removeMessageEvent(this._promoEnabledEvent);
        this._promoEnabledEvent.dispose();
        this._promoEnabledEvent = null;
      }
      this.destroyWindow();
      this._localization = null;
      this._assets = null;
      this._events = null;
      this._windowManager = null;
      this._connection = null;
      this._extensionView = null;
      this._disposed = true;
    }
  }
  createWindow() {
    let vipQuestsPromoXml = this._assets?.getAssetByName("vip_quests_promo_xml");
    let view = this._windowManager?.buildFromXML(vipQuestsPromoXml?.content, 1);
    if (view == null) throw new Error("Failed to construct citizenship VIP quests promo from XML.");
    view.findChildByName("quests_button")?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    view.findChildByName("minimize_region")?.addEventListener(WindowMouseEvent.CLICK, this.onMinMax);
    view.findChildByName("maximize_region")?.addEventListener(WindowMouseEvent.CLICK, this.onMinMax);
    this._originalHeight = view.height;
    return view;
  }
  destroyWindow() {
    this._extensionView?.detachExtension(ToolbarDisplayExtensionIds.VIP_QUESTS);
    this._view?.dispose();
    this._view = null;
  }
  onButtonClicked = __name((windowMouseEvent) => {
    this._connection?.send(new StartCampaignMessageComposer(this._vipQuestsCampaignName));
    this.destroyWindow();
  }, "onButtonClicked");
  onMinMax = __name((windowMouseEvent) => {
    this._expanded = !this._expanded;
    this.assignState();
  }, "onMinMax");
  assignState() {
    if (this._view != null) {
      this._view.findChildByName("content_itemlist").visible = this._expanded;
      this._view.findChildByName("promo_img").visible = this._expanded;
      this._view.height = this._expanded ? this._originalHeight : 33;
    }
  }
  onCitizenshipQuestPromoEnabled = __name((citizenshipVipOfferPromoEnabledEvent) => {
    if (this._view == null) {
      this._view = this.createWindow();
    }
    this.assignState();
    this._extensionView?.detachExtension(ToolbarDisplayExtensionIds.CLUB_PROMO);
    this._extensionView?.attachExtension(
      ToolbarDisplayExtensionIds.VIP_QUESTS,
      this._view,
      ExtensionFixedSlotsEnum.SLOT_CLUB_PROMO,
    );
  }, "onCitizenshipQuestPromoEnabled");
};
