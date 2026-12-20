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
  update(deltaTime) {
    if (this.isReady || this._loadingIcon == null) return;
    let rotationStep = CollectiblesView.LOADING_ICON_ROTATION_SPEED * (deltaTime / 1e3);
    this._loadingIcon.rotation += rotationStep;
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
    for (let messageEvent of this._messageEvents) this._collectiblesController.addMessageEvent(messageEvent);
  }
  requestClaimsForWallets(walletAddresses) {
    for (let walletAddress of walletAddresses) this.requestClaimsForWallet(walletAddress);
  }
  requestClaimsForWallet(walletAddress) {
    this._walletRequestQueue.push(walletAddress);
    if (this._loadingIntervalId == null) {
      this._loadingIntervalId = globalThis.setInterval(() => {
        this.processNextRequest();
      }, 600);
    }
  }
  processNextRequest() {
    if (this._isRequestInProgress || this._walletRequestQueue.length === 0) return;
    let walletAddress = this._walletRequestQueue.shift() ?? null;
    if (walletAddress != null) {
      this._collectiblesController.send(new GetNftClaimsMessageComposer(walletAddress));
      this._isRequestInProgress = true;
    }
  }
  updateClaimButtonState() {
    let hasItems = (this._rewardItemList?.numListItems ?? 0) > 0;
    let canClaim = !this._claimInProgress && !this._isRequestInProgress;
    if (hasItems && canClaim) {
      this.claimButton?.enable();
    } else {
      this.claimButton?.disable();
    }
  }
  onClaimClicked = __name((event) => {
    this.claimButton?.disable();
    this._claimInProgress = true;
    this._collectiblesController.send(new ClaimNftClaimsMessageComposer());
    this.setReady(false);
  }, "onClaimClicked");
  onNftClaimsMessage = __name((event) => {
    let parser = ClassUtils.getParserAs(event, NftClaimsMessageEventParser);
    if (parser != null) {
      for (let claim of parser?.nftClaims ?? [])
        if (claim.claimedAmount < claim.claimLimit) {
          this.createRewardItem(claim);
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
  onNftClaimResultMessage = __name((event) => {
    let parser = ClassUtils.getParserAs(event, NftClaimResultMessageEventParser);
    if (parser != null) {
      this._collectiblesController.notifications.addItem(
        parser?.success
          ? this.localization("collectibles.claiming.success")
          : this._collectiblesController.localizationManager.getLocalizationWithParams(
              "collectibles.claiming.failed",
              "",
              "id",
              String(parser?.resultCode ?? ""),
            ),
        NotificationType.INFO,
        "icon_curator_stamp_large_png",
      );
      if (parser?.success) {
        this.clearItems();
      }
      this._claimInProgress = false;
      this.updateClaimButtonState();
      this.setReady(true);
    }
  }, "onNftClaimResultMessage");
  createRewardItem(nftClaim) {
    if (nftClaim == null || this._rewardTemplate == null || this._rewardItemList == null) return;
    let listItem = this._rewardTemplate.clone();
    if (listItem == null) return;
    let rewardCollectibleItemRenderer = new RewardCollectibleItemRenderer(
      this._collectiblesController,
      nftClaim,
      listItem,
      this,
    );
    this._listItems.push(rewardCollectibleItemRenderer);
    this._rewardItemList.addListItem(listItem);
    rewardCollectibleItemRenderer.updateVisuals();
    rewardCollectibleItemRenderer.updateExpiresText(this.formatDate(nftClaim.validTo));
  }
  setReady(isReady) {
    let hasItems = (this._rewardItemList?.numListItems ?? 0) > 0;
    if (this.loadedContainer != null) {
      this.loadedContainer.visible = isReady && hasItems;
    }
    if (this.noContentContainer != null) {
      this.noContentContainer.visible = isReady && !hasItems;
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
      for (let messageEvent of this._messageEvents) {
        this._collectiblesController.removeMessageEvent(messageEvent);
        messageEvent.dispose();
      }
      this._messageEvents = null;
    }
  }
  clearItems() {
    for (let itemRenderer of this._listItems) itemRenderer.dispose();
    this._listItems = [];
    this._rewardItemList?.destroyListItems();
  }
  formatDate(timestamp) {
    let date = new Date(timestamp);
    let day = String(date.getDate()).padStart(2, "0");
    let month = String(date.getMonth() + 1).padStart(2, "0");
    let year = String(date.getFullYear());
    return `${day}/${month}/${year}`;
  }
  localization(key) {
    return this._collectiblesController.localizationManager.getLocalization(key);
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
