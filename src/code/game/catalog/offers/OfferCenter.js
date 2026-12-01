var OfferCenter = class OfferCenter {
  constructor(e, t, r) {
    this._windowManager = e;
    this._assets = t;
    this._catalog = r;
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
  set offerExtension(e) {
    this._offerExtension = e;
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
        for (let e of this._providers) e.dispose();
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
    let e = this._assets?.getAssetByName("offer_center_xml")?.content;
    if (e == null || ((this._window = this._windowManager?.buildFromXML(e)), this._window == null)) return;
    this._window.procedure = this.windowProcedure;
    this._window.center();
    let t = this._window.findChildByName("reward_list");
    if (t != null) {
      this._rewardTemplate = t.removeListItemAt(0);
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
      for (let e of this._providers)
        if (e.enabled) {
          e.load();
        }
  }, "onPollTimer");
  getNextProvider() {
    if (this._providers == null) return null;
    for (let e of this._providers) if (e.enabled && e.videoAvailable) return e;
    return null;
  }
  onOfferRewardDelivered = __name((e) => {
    let t = ClassUtils.getParserAs(e, OfferRewardDeliveredMessageParser);
    if (t != null) {
      this.addReward(t.name ?? "", t.contentType ?? "", t.classId);
    }
  }, "onOfferRewardDelivered");
  windowProcedure = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || !this.visible)) {
      if (t.name === "header_button_close") {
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
  addReward(e, t, r) {
    let a = new OfferReward(e, t, r);
    this._rewards?.unshift(a);
    if (this.visible) {
      let s = this._window?.findChildByName("reward_list");
      let o = this.createRewardItem(a);
      if (s != null && o != null) {
        s.addListItemAt(o, 0);
      }
    } else this._offerExtension?.indicateRewards();
  }
  populateRewardList() {
    if (!this.visible) return;
    let e = this._window?.findChildByName("reward_list");
    if (e != null) {
      e.destroyListItems();
      for (let t of this._rewards ?? []) {
        let r = this.createRewardItem(t);
        if (r != null) {
          e.addListItem(r);
        }
      }
    }
  }
  createRewardItem(e) {
    let t = this._rewardTemplate?.clone();
    if (t == null) return null;
    let r = t.findChildByName("reward_date");
    let a = t.findChildByName("reward_name");
    if (r != null) {
      r.caption = new Date().toLocaleString();
    }
    if (a != null) {
      a.caption = e.name;
    }
    let s = t.findChildByName("reward_icon");
    if (s != null) {
      this._catalog?.displayProductIcon(e.contentType, e.classId, s);
    }
    return t;
  }
};
