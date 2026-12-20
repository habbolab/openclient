var OfferCenter = class OfferCenter {
  constructor(windowManager, assets, catalog) {
    this._windowManager = windowManager;
    this._assets = assets;
    this._catalog = catalog;
    this._offerRewardDeliveredMessageEvent = new OfferRewardDeliveredMessageEvent(this.onOfferRewardDelivered);
    this._catalog?.connection?.addMessageEvent(this._offerRewardDeliveredMessageEvent);
    this._providers = [new SupersonicProvider(this), new SponsorPayProvider(this)];
    this._rewards = [];
    this._pollTimer = new Timer(OfferCenter.PROVIDER_POLLING_FREQUENCY);
    this._pollTimer.addEventListener(TimerEvent.TIMER, this.onPollTimer);
    this._pollTimer.start();
    this.onPollTimer();
  }
  static {
    __name(this, "OfferCenter");
  }
  static PROVIDER_POLLING_FREQUENCY = 18e5;
  _disposed = false;
  _offerExtension = null;
  _window = null;
  _offerProvider = null;
  _providers = null;
  _rewards = null;
  _rewardTemplate = null;
  _pollTimer = null;
  _offerRewardDeliveredMessageEvent = null;
  get disposed() {
    return this._disposed;
  }
  set offerExtension(offerExtension) {
    this._offerExtension = offerExtension;
  }
  get showingVideo() {
    return this._offerProvider != null && this._offerProvider.showingPopup;
  }
  get configuration() {
    return this._catalog;
  }
  dispose() {
    if (!this._disposed) {
      if (this._window != null) {
        this._window.dispose();
        this._window = null;
      }
      if (this._providers != null) {
        for (let provider of this._providers) provider.dispose();
        this._providers = null;
      }
      if (this._pollTimer != null) {
        this._pollTimer.stop();
        this._pollTimer = null;
      }
      if (this._offerRewardDeliveredMessageEvent != null) {
        this._catalog?.connection?.removeMessageEvent(this._offerRewardDeliveredMessageEvent);
        this._offerRewardDeliveredMessageEvent = null;
      }
      this._rewards = null;
      this._offerExtension = null;
      this._windowManager = null;
      this._catalog = null;
      this._assets = null;
      this._disposed = true;
    }
  }
  showRewards() {
    this.hide();
    let content = this._assets?.getAssetByName("offer_center_xml")?.content;
    if (content == null || ((this._window = this._windowManager?.buildFromXML(content)), this._window == null)) return;
    this._window.procedure = this.windowProcedure;
    this._window.center();
    let childByName = this._window.findChildByName("reward_list");
    if (childByName != null) {
      this._rewardTemplate = childByName.removeListItemAt(0);
      this.populateRewardList();
    }
  }
  showVideo() {
    this._offerProvider?.showVideo();
  }
  showSuccess() {}
  updateVideoStatus() {
    if (this._offerExtension != null) {
      this._offerProvider = this.getNextProvider();
      this._offerExtension.indicateVideoAvailable(this._offerProvider != null && this._offerProvider.videoAvailable);
    }
  }
  get visible() {
    return this._window != null && !this._window.disposed && this._window.visible;
  }
  onPollTimer = __name(() => {
    if (this._providers != null)
      for (let provider of this._providers)
        if (provider.enabled) {
          provider.load();
        }
  }, "onPollTimer");
  getNextProvider() {
    if (this._providers == null) return null;
    for (let provider of this._providers) if (provider.enabled && provider.videoAvailable) return provider;
    return null;
  }
  onOfferRewardDelivered = __name((message) => {
    let parser = ClassUtils.getParserAs(message, OfferRewardDeliveredMessageParser);
    if (parser != null) {
      this.addReward(parser.name ?? "", parser.contentType ?? "", parser.classId);
    }
  }, "onOfferRewardDelivered");
  windowProcedure = __name((event, window) => {
    if (!(event.type !== WindowMouseEvent.CLICK || !this.visible)) {
      if (window.name === "header_button_close") {
        this.hide();
      }
    }
  }, "windowProcedure");
  hide() {
    if (this._window != null) {
      this._rewardTemplate?.dispose();
      this._rewardTemplate = null;
      this._window.dispose();
      this._window = null;
    }
  }
  addReward(name, contentType, classId) {
    let offerReward = new OfferReward(name, contentType, classId);
    this._rewards?.unshift(offerReward);
    if (this.visible) {
      let childByName = this._window?.findChildByName("reward_list");
      let rewardItem = this.createRewardItem(offerReward);
      if (childByName != null && rewardItem != null) {
        childByName.addListItemAt(rewardItem, 0);
      }
    } else this._offerExtension?.indicateRewards();
  }
  populateRewardList() {
    if (!this.visible) return;
    let childByName = this._window?.findChildByName("reward_list");
    if (childByName != null) {
      childByName.destroyListItems();
      for (let offerReward of this._rewards ?? []) {
        let rewardItem = this.createRewardItem(offerReward);
        if (rewardItem != null) {
          childByName.addListItem(rewardItem);
        }
      }
    }
  }
  createRewardItem(offerReward) {
    let rewardItem = this._rewardTemplate?.clone();
    if (rewardItem == null) return null;
    let childByName = rewardItem.findChildByName("reward_date");
    let childByName2 = rewardItem.findChildByName("reward_name");
    if (childByName != null) {
      childByName.caption = new Date().toLocaleString();
    }
    if (childByName2 != null) {
      childByName2.caption = offerReward.name;
    }
    let childByName3 = rewardItem.findChildByName("reward_icon");
    if (childByName3 != null) {
      this._catalog?.displayProductIcon(offerReward.contentType, offerReward.classId, childByName3);
    }
    return rewardItem;
  }
};
