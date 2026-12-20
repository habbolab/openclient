var TransferNftsTab = class {
  constructor(collectiblesView, collectiblesController) {
    this._collectiblesView = collectiblesView;
    this._collectiblesController = collectiblesController;
    this._previewWidgetWindow = this._collectiblesView.window.findChildByName("transferContainer");
    this._loadingIcon = this._previewWidgetWindow?.findChildByName("loading_icon");
    this.addMessageEvents();
    this.initializeData();
    this.updateReadyState();
    this.updateTransferButtonState();
    this._collectiblesController.registerUpdateReceiver(this, 1);
    this.transferButton?.addEventListener(WindowMouseEvent.CLICK, this.onTransferClicked);
    this.transferWalletSelection?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectWallet);
  }
  static {
    __name(this, "TransferNftsTab");
  }
  _disposed = false;
  _messageEvents = null;
  _waitingForTransferFee = false;
  _waitingForAddresses = false;
  _nftTransferFee = 0;
  _isTransferring = false;
  _transferWallets = null;
  _loadingIcon;
  _previewWidgetWindow;
  get disposed() {
    return this._disposed;
  }
  onWalletsAddressesUpdated(event) {
    this.initializeTransferWallets(event ?? []);
  }
  onSilverBalanceUpdated() {
    this.updateTransferButtonState();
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
      this.removeMessageEvents();
      this.transferButton?.removeEventListener(WindowMouseEvent.CLICK, this.onTransferClicked);
      this.transferWalletSelection?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectWallet);
      this._collectiblesController.removeUpdateReceiver(this);
      this._previewWidgetWindow = null;
      this._loadingIcon = null;
      this._transferWallets = null;
    }
  }
  addMessageEvents() {
    this._messageEvents = [
      new NftTransferFeeMessageEvent(this.onNftTransferFeeMessage),
      new NftTransferAssetsResultMessageEvent(this.onNftTransferResultMessage),
    ];
    for (let e of this._messageEvents) this._collectiblesController.addMessageEvent(e);
  }
  onSelectWallet = __name((e) => {
    let selection = this.transferWalletSelection?.selection ?? -1;
    if (selection >= 0) {
      let r = String(this.transferWalletSelection?.enumerateSelection()?.[selection] ?? "");
      if (r.length > 32 && this.transferWalletSelection != null) {
        this.transferWalletSelection.caption = `${r.substring(0, 32)}...`;
      }
    }
    this.updateReadyState();
  }, "onSelectWallet");
  onNftTransferFeeMessage = __name((e) => {
    this._waitingForTransferFee = false;
    let t = ClassUtils.getParserAs(e, NftTransferFeeMessageEventParser);
    if (t != null) {
      this._nftTransferFee = t?.transferFee ?? 0;
      if (this.silverFeeText != null) {
        this.silverFeeText.text = String(this._nftTransferFee);
        this.silverFeeText.visible = this._nftTransferFee > 0;
      }
      if (this.silverIcon != null) {
        this.silverIcon.visible = this._nftTransferFee > 0;
      }
      this.updateReadyState();
      this.updateTransferButtonState();
    }
  }, "onNftTransferFeeMessage");
  updateReadyState() {
    if (this.loadedContainer != null) {
      this.loadedContainer.visible = this.isReady;
    }
    if (this.loadingContainer != null) {
      this.loadingContainer.visible = !this.isReady;
    }
  }
  updateTransferButtonState() {
    let e = this._nftTransferFee <= this._collectiblesController.catalog.getPurse().silverBalance;
    let t = (this._collectiblesView.stardustWallet ?? "") !== "";
    let r = !this._isTransferring;
    let a = this.selectedWallet != null;
    if (e && t && r && a) {
      this.transferButton?.enable();
    } else {
      this.transferButton?.disable();
    }
  }
  onTransferClicked = __name((e) => {
    this.transferButton?.disable();
    let t = this._collectiblesController.windowManager.confirm(
      "${collectibles.transfer}",
      "${collectibles.transfer.confirm}",
      0,
      this.onTransferConfirm,
    );
    if (t != null) {
      t.titleBarColor = 2763306;
    }
  }, "onTransferClicked");
  onTransferConfirm = __name((e, t) => {
    e.dispose();
    if (t.type === WindowEvent.WINDOW_EVENT_OK) {
      let selectedWallet = this.selectedWallet;
      if (selectedWallet == null) {
        this.updateTransferButtonState();
        return;
      }
      this._isTransferring = true;
      this._collectiblesController.send(new NftTransferAssetsMessageComposer(selectedWallet));
    }
    this.updateTransferButtonState();
  }, "onTransferConfirm");
  onNftTransferResultMessage = __name((e) => {
    let t = ClassUtils.getParserAs(e, NftTransferAssetsResultMessageEventParser);
    if (t != null) {
      this._collectiblesController.notifications.addItem(
        t?.success
          ? this.localization.getLocalization("collectibles.transfer.success")
          : this.localization.getLocalizationWithParams(
              "collectibles.transfer.error",
              "",
              "id",
              String(t?.resultCode ?? ""),
            ),
        NotificationType.INFO,
        "icon_curator_stamp_large_png",
      );
      this._isTransferring = false;
      this.updateTransferButtonState();
    }
  }, "onNftTransferResultMessage");
  initializeTransferWallets(transferWallets) {
    this.transferWalletSelection?.populate(transferWallets);
    this._transferWallets = transferWallets;
    if (transferWallets.length === 0) {
      if (this.transferWalletSelection != null) {
        this.transferWalletSelection.color = 13421772;
        this.transferWalletSelection.disable();
      }
    } else {
      if (this.transferWalletSelection != null) {
        this.transferWalletSelection.color = 16777215;
        this.transferWalletSelection.enable();
        this.transferWalletSelection.selection = 0;
      }
    }
    this._waitingForAddresses = false;
    this.updateReadyState();
    this.updateTransferButtonState();
  }
  get selectedWallet() {
    if (this._transferWallets == null) return null;
    let selection = this.transferWalletSelection?.selection ?? -1;
    return selection < 0 || selection >= this._transferWallets.length
      ? null
      : (this._transferWallets[selection] ?? null);
  }
  initializeData() {
    this._waitingForTransferFee = true;
    this._collectiblesController.send(new GetNftTransferFeeMessageComposer());
    let nonStardustWallets = this._collectiblesView.nonStardustWallets;
    if (nonStardustWallets != null) {
      this.initializeTransferWallets(nonStardustWallets);
    }
    this._waitingForAddresses = nonStardustWallets == null;
  }
  get isReady() {
    return !this._waitingForAddresses && !this._waitingForTransferFee;
  }
  get localization() {
    return this._collectiblesController.localizationManager;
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
  get loadingContainer() {
    return this._previewWidgetWindow?.findChildByName("loading_contents");
  }
  get loadedContainer() {
    return this._previewWidgetWindow?.findChildByName("loaded_content");
  }
  get transferButton() {
    return this._previewWidgetWindow?.findChildByName("transfer_button");
  }
  get transferWalletSelection() {
    return this._previewWidgetWindow?.findChildByName("transfer_wallet_selection");
  }
  get silverFeeText() {
    return this._previewWidgetWindow?.findChildByName("transfer_fee_text");
  }
  get silverIcon() {
    return this._previewWidgetWindow?.findChildByName("transfer_fee_icon");
  }
};
