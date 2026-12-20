var RewardClaimsTab = class {
  constructor(collectiblesView, collectiblesController) {
    this._collectiblesView = collectiblesView;
    this._collectiblesController = collectiblesController;
    this._previewWidgetWindow = this._collectiblesView.window.findChildByName("rewardsContainer");
    this._loadingIcon = this._previewWidgetWindow?.findChildByName("loading_icon");
    this._rewardItemList = this._previewWidgetWindow?.findChildByName("itemlist");
    this._rewardTemplate = this._rewardItemList?.getListItemByName("item_template") ?? null;
    if (this._rewardTemplate != null) {
      this._rewardItemList?.removeListItem(this._rewardTemplate);
    }
    this.setReady(false);
    this.addMessageEvents();
    this.updateClaimButtonState();
    this._collectiblesController.registerUpdateReceiver(this, 1);
    this.claimButton?.addEventListener(WindowMouseEvent.CLICK, this.onClaimClicked);
  }
  static {
    __name(this, "RewardClaimsTab");
  }
  _disposed = false;
  _messageEvents = null;
  _rewardItemList;
  _listItems = [];
  _rewardTemplate;
  _isReady = false;
  _claimInProgress = false;
  _walletRequestQueue = [];
  _loadingIntervalId = null;
  _isRequestInProgress = false;
  _loadingIcon;
  _previewWidgetWindow;
  get disposed() {
    return this._disposed;
  }
  onWalletsAddressesUpdated(event) {
    if (event == null || event.length === 0) {
      this.setReady(true);
      this.updateClaimButtonState();
      return;
    }
    this.requestClaimsForWallets(event);
  }
  update(e) {
    if (this.isReady || this._loadingIcon == null) return;
    let t = CollectiblesView.LOADING_ICON_ROTATION_SPEED * (e / 1e3);
    this._loadingIcon.rotation += t;
    this._loadingIcon.rotation %= 360;
    this._loadingIcon.invalidate();
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.clearItems();
      if (this._loadingIntervalId != null) {
        globalThis.clearInterval(this._loadingIntervalId);
        this._loadingIntervalId = null;
      }
      this.removeMessageEvents();
      this.claimButton?.removeEventListener(WindowMouseEvent.CLICK, this.onClaimClicked);
      this._collectiblesController.removeUpdateReceiver(this);
      this._previewWidgetWindow = null;
      this._loadingIcon = null;
      this._rewardItemList = null;
      this._rewardTemplate = null;
    }
  }
  addMessageEvents() {
    this._messageEvents = [
      new NftClaimsMessageEvent(this.onNftClaimsMessage),
      new NftClaimResultMessageEvent(this.onNftClaimResultMessage),
    ];
    for (let e of this._messageEvents) this._collectiblesController.addMessageEvent(e);
  }
  requestClaimsForWallets(e) {
    for (let t of e) this.requestClaimsForWallet(t);
  }
  requestClaimsForWallet(e) {
    this._walletRequestQueue.push(e);
    if (this._loadingIntervalId == null) {
      this._loadingIntervalId = globalThis.setInterval(() => {
        this.processNextRequest();
      }, 600);
    }
  }
  processNextRequest() {
    if (this._isRequestInProgress || this._walletRequestQueue.length === 0) return;
    let e = this._walletRequestQueue.shift() ?? null;
    if (e != null) {
      this._collectiblesController.send(new GetNftClaimsMessageComposer(e));
      this._isRequestInProgress = true;
    }
  }
  updateClaimButtonState() {
    let e = (this._rewardItemList?.numListItems ?? 0) > 0;
    let t = !this._claimInProgress && !this._isRequestInProgress;
    if (e && t) {
      this.claimButton?.enable();
    } else {
      this.claimButton?.disable();
    }
  }
  onClaimClicked = __name((e) => {
    this.claimButton?.disable();
    this._claimInProgress = true;
    this._collectiblesController.send(new ClaimNftClaimsMessageComposer());
    this.setReady(false);
  }, "onClaimClicked");
  onNftClaimsMessage = __name((e) => {
    let t = ClassUtils.getParserAs(e, NftClaimsMessageEventParser);
    if (t != null) {
      for (let r of t?.nftClaims ?? [])
        if (r.claimedAmount < r.claimLimit) {
          this.createRewardItem(r);
        }
      this._isRequestInProgress = false;
      if (this._walletRequestQueue.length === 0) {
        if (this._loadingIntervalId != null) {
          globalThis.clearInterval(this._loadingIntervalId);
          this._loadingIntervalId = null;
        }
        this.setReady(true);
        this.updateClaimButtonState();
      }
    }
  }, "onNftClaimsMessage");
  onNftClaimResultMessage = __name((e) => {
    let t = ClassUtils.getParserAs(e, NftClaimResultMessageEventParser);
    if (t != null) {
      this._collectiblesController.notifications.addItem(
        t?.success
          ? this.localization("collectibles.claiming.success")
          : this._collectiblesController.localizationManager.getLocalizationWithParams(
              "collectibles.claiming.failed",
              "",
              "id",
              String(t?.resultCode ?? ""),
            ),
        NotificationType.INFO,
        "icon_curator_stamp_large_png",
      );
      if (t?.success) {
        this.clearItems();
      }
      this._claimInProgress = false;
      this.updateClaimButtonState();
      this.setReady(true);
    }
  }, "onNftClaimResultMessage");
  createRewardItem(nftClaim) {
    if (nftClaim == null || this._rewardTemplate == null || this._rewardItemList == null) return;
    let t = this._rewardTemplate.clone();
    if (t == null) return;
    let rewardCollectibleItemRenderer = new RewardCollectibleItemRenderer(
      this._collectiblesController,
      nftClaim,
      t,
      this,
    );
    this._listItems.push(rewardCollectibleItemRenderer);
    this._rewardItemList.addListItem(t);
    rewardCollectibleItemRenderer.updateVisuals();
    rewardCollectibleItemRenderer.updateExpiresText(this.formatDate(nftClaim.validTo));
  }
  setReady(isReady) {
    let t = (this._rewardItemList?.numListItems ?? 0) > 0;
    if (this.loadedContainer != null) {
      this.loadedContainer.visible = isReady && t;
    }
    if (this.noContentContainer != null) {
      this.noContentContainer.visible = isReady && !t;
    }
    if (this.loadingContainer != null) {
      this.loadingContainer.visible = !isReady;
    }
    this._isReady = isReady;
  }
  get isReady() {
    return this._isReady;
  }
  removeMessageEvents() {
    if (this._messageEvents != null) {
      for (let e of this._messageEvents) {
        this._collectiblesController.removeMessageEvent(e);
        e.dispose();
      }
      this._messageEvents = null;
    }
  }
  clearItems() {
    for (let e of this._listItems) e.dispose();
    this._listItems = [];
    this._rewardItemList?.destroyListItems();
  }
  formatDate(e) {
    let date = new Date(e);
    let r = String(date.getDate()).padStart(2, "0");
    let a = String(date.getMonth() + 1).padStart(2, "0");
    let s = String(date.getFullYear());
    return `${r}/${a}/${s}`;
  }
  localization(e) {
    return this._collectiblesController.localizationManager.getLocalization(e);
  }
  get loadingContainer() {
    return this._previewWidgetWindow?.findChildByName("loading_contents");
  }
  get loadedContainer() {
    return this._previewWidgetWindow?.findChildByName("loaded_content");
  }
  get noContentContainer() {
    return this._previewWidgetWindow?.findChildByName("no_content_container");
  }
  get claimButton() {
    return this._previewWidgetWindow?.findChildByName("claim_button");
  }
};
