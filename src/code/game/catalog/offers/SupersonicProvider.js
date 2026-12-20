var SupersonicProvider = class SupersonicProvider {
  constructor(offerCenter) {
    this._offerCenter = offerCenter;
    if (this.enabled) {
      ExternalInterface.addCallback(SupersonicProvider.CAMPAIGN_READY_CALLBACK, this.onCampaignsReady);
      ExternalInterface.addCallback(SupersonicProvider.CAMPAIGN_COMPLETED_CALLBACK, this.onCampaignCompleted);
      ExternalInterface.addCallback(SupersonicProvider.CAMPAIGN_OPEN_CALLBACK, this.onCampaignOpen);
      ExternalInterface.addCallback(SupersonicProvider.CAMPAIGN_CLOSE_CALLBACK, this.onCampaignClose);
    }
  }
  static {
    __name(this, "SupersonicProvider");
  }
  static CAMPAIGN_READY_CALLBACK = "supersonicAdsOnCampaignsReady";
  static CAMPAIGN_COMPLETED_CALLBACK = "supersonicAdsOnCampaignCompleted";
  static CAMPAIGN_OPEN_CALLBACK = "supersonicAdsOnCampaignOpen";
  static CAMPAIGN_CLOSE_CALLBACK = "supersonicAdsOnCampaignClose";
  static ADS_LOAD_CAMPAIGNS = "supersonicAdsLoadCampaigns";
  static ADS_CAMPAIGN_ENGAGE = "supersonicAdsCamapaignEngage";
  _disposed = false;
  _offerCount = 0;
  _showingPopup = false;
  _integrationLoaded = false;
  get disposed() {
    return this._disposed;
  }
  get enabled() {
    return !!this._offerCenter?.configuration.getBoolean("offers.supersonic.enabled") && ExternalInterface.available;
  }
  get videoAvailable() {
    return this._offerCount > 0;
  }
  get showingPopup() {
    return this._showingPopup;
  }
  dispose() {
    if (!this._disposed) {
      if (ExternalInterface.available) {
        ExternalInterface.addCallback(SupersonicProvider.CAMPAIGN_READY_CALLBACK, null);
        ExternalInterface.addCallback(SupersonicProvider.CAMPAIGN_COMPLETED_CALLBACK, null);
        ExternalInterface.addCallback(SupersonicProvider.CAMPAIGN_OPEN_CALLBACK, null);
        ExternalInterface.addCallback(SupersonicProvider.CAMPAIGN_CLOSE_CALLBACK, null);
      }
      this._offerCenter = null;
      this._disposed = true;
    }
  }
  load() {
    if (this.enabled && !this._integrationLoaded)
      try {
        ExternalInterface.call(SupersonicProvider.ADS_LOAD_CAMPAIGNS);
        this._integrationLoaded = true;
      } catch {}
  }
  showVideo() {
    if (this.enabled && this._offerCount > 0)
      try {
        ExternalInterface.call(SupersonicProvider.ADS_CAMPAIGN_ENGAGE);
        this._offerCount--;
      } catch {}
  }
  onCampaignsReady = __name((campaignCount) => {
    this._offerCount = Number.parseInt(String(campaignCount ?? ""), 10) || 0;
    this.updateVideoStatus();
  }, "onCampaignsReady");
  onCampaignOpen = __name(() => {
    this._showingPopup = true;
    this.updateVideoStatus();
  }, "onCampaignOpen");
  onCampaignClose = __name(() => {
    this._showingPopup = false;
    this.updateVideoStatus();
  }, "onCampaignClose");
  onCampaignCompleted = __name(() => {}, "onCampaignCompleted");
  updateVideoStatus() {
    this._offerCenter?.updateVideoStatus();
  }
};
