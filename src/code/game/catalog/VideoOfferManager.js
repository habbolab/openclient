var VideoOfferManager = class VideoOfferManager {
  constructor(catalog) {
    this._catalog = catalog;
    this._catalog?.connection?.addMessageEvent(new UserRightsMessageEvent(this.onUserRights));
    this.addCallbacks();
  }
  static {
    __name(this, "VideoOfferManager");
  }
  static CAMPAIGN_READY_CALLBACK = "supersaverAdsOnCampaignsReady";
  static CAMPAIGN_COMPLETE_CALLBACK = "supersaverAdsOnCampaignCompleted";
  static CAMPAIGN_OPEN_CALLBACK = "supersaverAdsOnCampaignOpen";
  static CAMPAIGN_CLOSE_CALLBACK = "supersaverAdsOnCampaignClose";
  static ADS_LOAD_CAMPAIGNS = "supersaverAdsLoadCampaigns";
  static ADS_CAMPAIGN_ENGAGE = "supersaverAdsCamapaignEngage";
  _disposed = false;
  _enabled = false;
  _offersAvailable = 0;
  _offersViewed = 0;
  _offersRequested = false;
  _offersReceived = false;
  _launchers = [];
  _callbacksAdded = false;
  get disposed() {
    return this._disposed;
  }
  get enabled() {
    return this._enabled;
  }
  dispose() {
    if (!this._disposed) {
      this._catalog = null;
      this._launchers = [];
      this._enabled = false;
      if (this._callbacksAdded && ExternalInterface.available) {
        Reflect.deleteProperty(globalThis, VideoOfferManager.CAMPAIGN_READY_CALLBACK);
        Reflect.deleteProperty(globalThis, VideoOfferManager.CAMPAIGN_COMPLETE_CALLBACK);
        Reflect.deleteProperty(globalThis, VideoOfferManager.CAMPAIGN_OPEN_CALLBACK);
        Reflect.deleteProperty(globalThis, VideoOfferManager.CAMPAIGN_CLOSE_CALLBACK);
        this._callbacksAdded = false;
      }
      this._disposed = true;
    }
  }
  load(videoOfferLauncher) {
    if (this._enabled) {
      if (this._offersRequested && this._offersReceived) {
        videoOfferLauncher.offersAvailable(this._offersAvailable);
        return;
      }
      if (!this._offersRequested && ExternalInterface.available) {
        ExternalInterface.call(VideoOfferManager.ADS_LOAD_CAMPAIGNS);
        this._offersRequested = true;
      }
      this._launchers.push(videoOfferLauncher);
    }
  }
  launch(videoOfferTypeEnum) {
    return !this._enabled || this._offersAvailable < 1 || !ExternalInterface.available
      ? false
      : ((this._offersViewed += 1),
        ExternalInterface.call(VideoOfferManager.ADS_CAMPAIGN_ENGAGE),
        this.turnVolumeDown(),
        this._catalog?.connection?.send(
          new EventLogMessageComposer("SuperSaverAds", "client_action", "supersaverads.video.promo.launched"),
        ),
        this._offersAvailable > this._offersViewed);
  }
  onCampaignsReady = __name((...args) => {
    let campaignCount = String(args[0] ?? "0");
    for (
      this._offersReceived = true,
        this._offersAvailable = Number.parseInt(campaignCount, 10),
        Number.isNaN(this._offersAvailable) && (this._offersAvailable = 0);
      this._launchers.length > 0;
    )
      this._launchers.pop()?.offersAvailable(this._offersAvailable);
  }, "onCampaignsReady");
  onCampaignOpen = __name(() => {}, "onCampaignOpen");
  onCampaignClose = __name(() => {
    this.turnVolumeUp();
    this._catalog?.connection?.send(
      new EventLogMessageComposer("SuperSaverAds", "client_action", "supersaverads.video.promo.close"),
    );
  }, "onCampaignClose");
  onCampaignComplete = __name(() => {
    this.turnVolumeUp();
    this._catalog?.connection?.send(
      new EventLogMessageComposer("SuperSaverAds", "client_action", "supersaverads.video.promo.complete"),
    );
  }, "onCampaignComplete");
  addCallbacks() {
    if (!(!this._enabled || this._callbacksAdded || !ExternalInterface.available)) {
      ExternalInterface.addCallback(VideoOfferManager.CAMPAIGN_READY_CALLBACK, this.onCampaignsReady);
      ExternalInterface.addCallback(VideoOfferManager.CAMPAIGN_COMPLETE_CALLBACK, this.onCampaignComplete);
      ExternalInterface.addCallback(VideoOfferManager.CAMPAIGN_OPEN_CALLBACK, this.onCampaignOpen);
      ExternalInterface.addCallback(VideoOfferManager.CAMPAIGN_CLOSE_CALLBACK, this.onCampaignClose);
      this._callbacksAdded = true;
    }
  }
  onUserRights = __name((userRights) => {
    if (userRights.securityLevel >= SecurityLevelEnum.CELEBRITY) {
      this._enabled = false;
      this.addCallbacks();
    }
  }, "onUserRights");
  turnVolumeDown() {
    this._catalog?.soundManager?.mute(true);
  }
  turnVolumeUp() {
    this._catalog?.soundManager?.mute(false);
  }
};
