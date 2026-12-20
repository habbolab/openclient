var WiredContractController = class {
  static {
    __name(this, "WiredContractController");
  }
  _disposed = false;
  _roomEvents;
  _presetManager;
  _messageEvents;
  _pendingContractId = -1;
  _addEditElement = null;
  _paymentContract = null;
  _rewardContract = null;
  _tradeContract = null;
  _xCache = Number.MAX_SAFE_INTEGER;
  _yCache = Number.MAX_SAFE_INTEGER;
  _messageEventsRegistered = false;
  constructor(roomEvents) {
    this._roomEvents = roomEvents;
    this._presetManager = new UbuntuPresetManager(roomEvents);
    this._messageEvents = [];
    this._messageEvents.push(new WiredOpenContractMessageEvent((event) => this.onOpenContract(event)));
    this._messageEvents.push(new WiredContractContentsMessageEvent((event) => this.onContractContents(event)));
    this._messageEvents.push(new WiredContractUpdateResultMessageEvent((event) => this.onContractUpdateResult(event)));
    for (let messageEvent of this._messageEvents) this.addMessageEvent(messageEvent);
  }
  onCommunicationReady() {
    if (!this._messageEventsRegistered)
      for (let messageEvent of this._messageEvents ?? []) this.addMessageEvent(messageEvent);
  }
  onOpenContract(wiredOpenContractMessageEvent) {
    let parser = wiredOpenContractMessageEvent.getParser();
    this._pendingContractId = parser.contractId;
    this.communicationManager.connection.send(new WiredOpenContractMessageComposer(this._pendingContractId));
  }
  onContractContents(wiredContractContentsMessageEvent) {
    let parser = wiredContractContentsMessageEvent.getParser();
    if (parser.contractId !== this._pendingContractId) return;
    this._pendingContractId = -1;
    this.closeAllOpenFrames();
    let openContract = null;
    if (parser.contractType === WiredContractContentsMessageParser.CONTRACT_TYPE_PAYMENT) {
      if (this._paymentContract == null) {
        this._paymentContract = new PaymentContract(this, this._presetManager);
      }
      this._paymentContract.show(parser);
      openContract = this._paymentContract;
    } else {
      if (parser.contractType === WiredContractContentsMessageParser.CONTRACT_TYPE_TRADE) {
        if (this._tradeContract == null) {
          this._tradeContract = new TradeContract(this, this._presetManager);
        }
        this._tradeContract.show(parser);
        openContract = this._tradeContract;
      } else {
        if (parser.contractType === WiredContractContentsMessageParser.CONTRACT_TYPE_REWARD) {
          if (this._rewardContract == null) {
            this._rewardContract = new RewardContract(this, this._presetManager);
          }
          this._rewardContract.show(parser);
          openContract = this._rewardContract;
        }
      }
    }
    if (
      openContract != null &&
      !(this._yCache === Number.MAX_SAFE_INTEGER || this._xCache === Number.MAX_SAFE_INTEGER)
    ) {
      openContract.window.y = this._yCache;
      openContract.window.x = this._xCache;
    }
  }
  saveContract(abstractContract) {
    let validationError = abstractContract.validate();
    if (validationError != null) {
      this._roomEvents.windowManager.alert("${wiredfurni.error.title}", validationError, 0, null);
      return;
    }
    let contents = [];
    abstractContract.addContentsToComposer(contents);
    this.communicationManager.connection.send(new WiredUpdateContractMessageComposer(contents));
  }
  onContractUpdateResult(wiredContractUpdateResultMessageEvent) {
    let parser = wiredContractUpdateResultMessageEvent.getParser();
    if (parser.isSuccess) this.closeAllOpenFrames();
    else {
      let errorKey = `wiredcontracts.error.${parser.failCode}`;
      let localizationWithParams = this._roomEvents.localization.getLocalizationWithParams(errorKey, errorKey);
      this._roomEvents.windowManager.alert("${wiredfurni.error.title}", localizationWithParams, 0, null);
    }
  }
  clear() {
    this.closeAllOpenFrames();
    this._xCache = Number.MAX_SAFE_INTEGER;
    this._yCache = Number.MAX_SAFE_INTEGER;
    this._addEditElement?.forgetLocation();
  }
  closeAllOpenFrames() {
    this._addEditElement?.hide();
    if (this._paymentContract?.isShowing()) {
      this._paymentContract.hide();
    } else {
      if (this._rewardContract?.isShowing()) {
        this._rewardContract.hide();
      } else {
        if (this._tradeContract?.isShowing()) {
          this._tradeContract.hide();
        }
      }
    }
  }
  cacheWindowLocation(windowModel) {
    this._yCache = windowModel.y;
    this._xCache = windowModel.x;
  }
  get addEditContractElement() {
    if (this._addEditElement == null) {
      this._addEditElement = new AddEditContractElement(this, this._presetManager);
    }
    return this._addEditElement;
  }
  get communicationManager() {
    return this._roomEvents.communication;
  }
  addMessageEvent(messageEvent) {
    let communication = this._roomEvents?.communication;
    if (communication != null) {
      communication.addHabboConnectionMessageEvent(messageEvent);
      this._messageEventsRegistered = true;
    }
  }
  removeMessageEvent(messageEvent) {
    let communication = this._roomEvents?.communication;
    communication?.removeHabboConnectionMessageEvent(messageEvent);
  }
  get roomEvents() {
    return this._roomEvents;
  }
  dispose() {
    if (!this._disposed) {
      if (this._addEditElement != null) {
        this._addEditElement.dispose();
        this._addEditElement = null;
      }
      if (this._tradeContract != null) {
        this._tradeContract.dispose();
        this._tradeContract = null;
      }
      if (this._rewardContract != null) {
        this._rewardContract.dispose();
        this._rewardContract = null;
      }
      if (this._paymentContract != null) {
        this._paymentContract.dispose();
        this._paymentContract = null;
      }
      for (let messageEvent of this._messageEvents ?? []) this.removeMessageEvent(messageEvent);
      this._messageEvents = null;
      this._presetManager = null;
      this._roomEvents = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
};
