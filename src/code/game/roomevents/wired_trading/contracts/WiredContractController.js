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
  constructor(e) {
    this._roomEvents = e;
    this._presetManager = new UbuntuPresetManager(e);
    this._messageEvents = [];
    this._messageEvents.push(new WiredOpenContractMessageEvent((t) => this.onOpenContract(t)));
    this._messageEvents.push(new WiredContractContentsMessageEvent((t) => this.onContractContents(t)));
    this._messageEvents.push(new WiredContractUpdateResultMessageEvent((t) => this.onContractUpdateResult(t)));
    for (let t of this._messageEvents) this.addMessageEvent(t);
  }
  onCommunicationReady() {
    if (!this._messageEventsRegistered) for (let e of this._messageEvents ?? []) this.addMessageEvent(e);
  }
  onOpenContract(e) {
    let t = e.getParser();
    this._pendingContractId = t.contractId;
    this.communicationManager.connection.send(new WiredOpenContractMessageComposer(this._pendingContractId));
  }
  onContractContents(e) {
    let t = e.getParser();
    if (t.contractId !== this._pendingContractId) return;
    this._pendingContractId = -1;
    this.closeAllOpenFrames();
    let r = null;
    if (t.contractType === WiredContractContentsMessageParser.CONTRACT_TYPE_PAYMENT) {
      if (this._paymentContract == null) {
        this._paymentContract = new PaymentContract(this, this._presetManager);
      }
      this._paymentContract.show(t);
      r = this._paymentContract;
    } else {
      if (t.contractType === WiredContractContentsMessageParser.CONTRACT_TYPE_TRADE) {
        if (this._tradeContract == null) {
          this._tradeContract = new TradeContract(this, this._presetManager);
        }
        this._tradeContract.show(t);
        r = this._tradeContract;
      } else {
        if (t.contractType === WiredContractContentsMessageParser.CONTRACT_TYPE_REWARD) {
          if (this._rewardContract == null) {
            this._rewardContract = new RewardContract(this, this._presetManager);
          }
          this._rewardContract.show(t);
          r = this._rewardContract;
        }
      }
    }
    if (r != null && !(this._yCache === Number.MAX_SAFE_INTEGER || this._xCache === Number.MAX_SAFE_INTEGER)) {
      r.window.y = this._yCache;
      r.window.x = this._xCache;
    }
  }
  saveContract(e) {
    let t = e.validate();
    if (t != null) {
      this._roomEvents.windowManager.alert("${wiredfurni.error.title}", t, 0, null);
      return;
    }
    let r = [];
    e.addContentsToComposer(r);
    this.communicationManager.connection.send(new WiredUpdateContractMessageComposer(r));
  }
  onContractUpdateResult(e) {
    let t = e.getParser();
    if (t.isSuccess) this.closeAllOpenFrames();
    else {
      let r = `wiredcontracts.error.${t.failCode}`;
      let a = this._roomEvents.localization.getLocalizationWithParams(r, r);
      this._roomEvents.windowManager.alert("${wiredfurni.error.title}", a, 0, null);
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
  cacheWindowLocation(e) {
    this._yCache = e.y;
    this._xCache = e.x;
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
  addMessageEvent(e) {
    let t = this._roomEvents?.communication;
    if (t != null) {
      t.addHabboConnectionMessageEvent(e);
      this._messageEventsRegistered = true;
    }
  }
  removeMessageEvent(e) {
    let t = this._roomEvents?.communication;
    t?.removeHabboConnectionMessageEvent(e);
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
      for (let e of this._messageEvents ?? []) this.removeMessageEvent(e);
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
