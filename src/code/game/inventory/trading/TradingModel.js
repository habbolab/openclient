var TradingModel = class TradingModel {
  constructor(
    inventory,
    windowManagerComponent,
    communication,
    assetLibraryCollection,
    roomEngine,
    localization,
    soundManagerFlash10,
    notifications,
  ) {
    this._inventory = inventory;
    this._communication = communication;
    this._localization = localization;
    this._notifications = notifications;
    this._tradingView = new TradingView(
      this,
      windowManagerComponent,
      assetLibraryCollection,
      roomEngine,
      this._localization,
      soundManagerFlash10,
    );
    this._nameScamWarningController = new TradingNameScamWarningController(
      windowManagerComponent,
      assetLibraryCollection,
      this._localization,
      this._communication,
    );
  }
  static {
    __name(this, "TradingModel");
  }
  static MAX_ITEMS_TO_TRADE = 9;
  static TRADING_STATE_READY = 0;
  static TRADING_STATE_RUNNING = 1;
  static TRADING_STATE_COUNTDOWN = 2;
  static TRADING_STATE_CONFIRMING = 3;
  static TRADING_STATE_CONFIRMED = 4;
  static TRADING_STATE_COMPLETED = 5;
  static TRADING_STATE_CANCELLED = 6;
  static SHOW_NAME_SCAM_WARNING_FOR_SELF_INITIATED_TRADES = true;
  _disposed = false;
  _state = TradingModel.TRADING_STATE_READY;
  _ownUserId = -1;
  _ownUserName = "";
  _ownUserItems = new HabboMap();
  _ownUserNumItems = 0;
  _ownUserNumCredits = 0;
  _ownUserNftItems = new HabboMap();
  _ownUserNumNftItems = 0;
  _ownUserAccepts = false;
  _ownUserCanTrade = false;
  _otherUserId = -1;
  _otherUserName = "";
  _otherUserItems = new HabboMap();
  _otherUserNumItems = 0;
  _otherUserNumCredits = 0;
  _otherUserNftItems = new HabboMap();
  _otherUserNumNftItems = 0;
  _otherUserAccepts = false;
  _otherUserCanTrade = false;
  _requiredSilverFee = 0;
  _playerSilver = 0;
  _otherPlayerSilver = 0;
  _nameScamWarningController;
  _tradingView;
  get running() {
    return this._state !== TradingModel.TRADING_STATE_READY;
  }
  get state() {
    return this._state;
  }
  get disposed() {
    return this._disposed;
  }
  get ownUserId() {
    return this._ownUserId;
  }
  get ownUserName() {
    return this._ownUserName;
  }
  get ownUserItems() {
    return this._ownUserItems;
  }
  get ownUserAccepts() {
    return this._ownUserAccepts;
  }
  get ownUserCanTrade() {
    return this._ownUserCanTrade;
  }
  get otherUserId() {
    return this._otherUserId;
  }
  get otherUserName() {
    return this._otherUserName;
  }
  get otherUserItems() {
    return this._otherUserItems;
  }
  get otherUserAccepts() {
    return this._otherUserAccepts;
  }
  get otherUserCanTrade() {
    return this._otherUserCanTrade;
  }
  get ownUserNftItems() {
    return this._ownUserNftItems;
  }
  get ownUserNumNftItems() {
    return this._ownUserNumNftItems;
  }
  get otherUserNftItems() {
    return this._otherUserNftItems;
  }
  get otherUserNumNftItems() {
    return this._otherUserNumNftItems;
  }
  get ownUserNumItems() {
    return this._ownUserNumItems;
  }
  get ownHasAnyOffer() {
    return this._ownUserItems.length > 0 || this._ownUserNftItems.length > 0;
  }
  get ownUserNumItemsTotal() {
    return this._ownUserNumItems + this._ownUserNumNftItems;
  }
  get ownUserNumCredits() {
    return this._ownUserNumCredits;
  }
  get otherUserNumItems() {
    return this._otherUserNumItems;
  }
  get otherHasAnyOffer() {
    return this._otherUserItems.length > 0 || this._otherUserNftItems.length > 0;
  }
  get otherUserNumItemsTotal() {
    return this._otherUserNumItems + this._otherUserNumNftItems;
  }
  get otherUserNumCredits() {
    return this._otherUserNumCredits;
  }
  get requiredSilverFee() {
    return this._requiredSilverFee;
  }
  get playerSilver() {
    return this._playerSilver;
  }
  get otherPlayerSilver() {
    return this._otherPlayerSilver;
  }
  dispose() {
    if (!this._disposed) {
      this._tradingView?.dispose();
      this._tradingView = null;
      this._nameScamWarningController?.dispose();
      this._nameScamWarningController = null;
      this._ownUserItems.dispose();
      this._ownUserNftItems.dispose();
      this._otherUserItems.dispose();
      this._otherUserNftItems.dispose();
      this._inventory = null;
      this._communication = null;
      this._localization = null;
      this._notifications = null;
      this._disposed = true;
    }
  }
  startTrading(ownUserId, ownUserName, ownUserCanTrade, otherUserId, otherUserName, otherUserCanTrade, d = false) {
    this._ownUserId = ownUserId;
    this._ownUserName = ownUserName;
    this._ownUserItems.dispose();
    this._ownUserNftItems.dispose();
    this._ownUserItems = new HabboMap();
    this._ownUserNftItems = new HabboMap();
    this._ownUserAccepts = false;
    this._ownUserCanTrade = ownUserCanTrade;
    this._otherUserId = otherUserId;
    this._otherUserName = otherUserName;
    this._otherUserItems.dispose();
    this._otherUserNftItems.dispose();
    this._otherUserItems = new HabboMap();
    this._otherUserNftItems = new HabboMap();
    this._otherUserAccepts = false;
    this._otherUserCanTrade = otherUserCanTrade;
    this._requiredSilverFee = 0;
    this._playerSilver = 0;
    this._otherPlayerSilver = 0;
    this._ownUserNumNftItems = 0;
    this._ownUserNumItems = 0;
    this._ownUserNumCredits = 0;
    this._otherUserNumNftItems = 0;
    this._otherUserNumItems = 0;
    this._otherUserNumCredits = 0;
    this._nameScamWarningController?.hide();
    let c = this.detectNameScam(d);
    let f = c.nameScamDetected ? this.createNameScamWarningData(c) : null;
    this.state = TradingModel.TRADING_STATE_RUNNING;
    this._tradingView?.setup(ownUserId, ownUserCanTrade, otherUserId, otherUserCanTrade);
    this._tradingView?.updateItemList(this._ownUserId);
    this._tradingView?.updateItemList(this._otherUserId);
    this._tradingView?.updateUserInterface();
    this._tradingView?.clearItemLists();
    this._inventory?.toggleInventoryPage(InventoryCategory.FURNITURE);
    this._inventory?.events.dispatchEvent?.(
      new FlashEvent(HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_TRADING),
    );
    if (f != null) {
      this._nameScamWarningController?.show(f);
    }
  }
  close() {
    if (this.running) {
      if (this._state !== TradingModel.TRADING_STATE_READY && this._state !== TradingModel.TRADING_STATE_COMPLETED) {
        this.requestCancelTrading();
        this.state = TradingModel.TRADING_STATE_CANCELLED;
      }
      this.state = TradingModel.TRADING_STATE_READY;
      this._inventory?.toggleInventorySubPage(InventorySubCategory.EMPTY);
    }
    this._nameScamWarningController?.hide();
    this._tradingView?.setMinimized(false);
  }
  detectNameScam(e) {
    return !e && !TradingModel.SHOW_NAME_SCAM_WARNING_FOR_SELF_INITIATED_TRADES
      ? TradingNameScamDetectionResult.NO_MATCHES
      : TradingNameScamDetector.detect(
          this._otherUserName,
          this.getRoomUserNamesForNameScamDetection(),
          this.getFriendNamesForNameScamDetection(),
        );
  }
  createNameScamWarningData(tradingNameScamDetectionResult) {
    let t = "";
    let roomSession = this._inventory?.roomSession ?? null;
    if (roomSession?.userDataManager != null) {
      let userData = roomSession.userDataManager.getUserData(this._otherUserId);
      if (userData?.figure != null) {
        t = userData.figure;
      }
    }
    return new TradingNameScamWarningData(
      this._otherUserId,
      this._otherUserName,
      t,
      tradingNameScamDetectionResult.similarInRoom,
      tradingNameScamDetectionResult.similarInFriends,
    );
  }
  getRoomUserNamesForNameScamDetection() {
    let roomSession = this._inventory?.roomSession ?? null;
    if (roomSession?.userDataManager == null) return [];
    let t = [];
    for (let r of roomSession.userDataManager.getAllUserIds()) {
      if (r === this._ownUserId || r === this._otherUserId) continue;
      let userData = roomSession.userDataManager.getUserData(r);
      if (!(userData == null || userData.name == null || userData.name.length === 0)) {
        t.push(userData.name);
      }
    }
    return t;
  }
  getFriendNamesForNameScamDetection() {
    let friendNames = this._inventory?.friendList?.getFriendNames() ?? null;
    return friendNames ?? [];
  }
  isConfirmingWeb3Trade() {
    return this.isWeb3Trade() && this._state === TradingModel.TRADING_STATE_CONFIRMED;
  }
  isWeb3Trade() {
    return this._requiredSilverFee > 0 || this._otherUserNftItems.length > 0 || this._ownUserNftItems.length > 0;
  }
  categorySwitch(e) {
    this._tradingView?.setMinimized(e !== InventoryCategory.FURNITURE && e !== InventoryCategory.COLLECTIBLES);
    this._inventory?.updateSubView();
  }
  set state(state) {
    let t = false;
    if (this._state !== state) {
      switch (this._state) {
        case TradingModel.TRADING_STATE_READY:
          if (state === TradingModel.TRADING_STATE_RUNNING || state === TradingModel.TRADING_STATE_COMPLETED) {
            this._state = state;
            this._inventory?.onTradeActiveChanged();
            t = true;
          }
          break;
        case TradingModel.TRADING_STATE_RUNNING:
          if (state === TradingModel.TRADING_STATE_COUNTDOWN) {
            this._state = state;
            t = true;
            this.startConfirmCountdown();
          } else {
            if (state === TradingModel.TRADING_STATE_CANCELLED) {
              this._state = state;
              this._tradingView?.setMinimized(false);
              t = true;
            }
          }
          break;
        case TradingModel.TRADING_STATE_COUNTDOWN:
          if (state === TradingModel.TRADING_STATE_CONFIRMING) {
            this._state = state;
            t = true;
          } else {
            if (state === TradingModel.TRADING_STATE_CANCELLED) {
              this._state = state;
              this._tradingView?.setMinimized(false);
              t = true;
            } else {
              if (state === TradingModel.TRADING_STATE_RUNNING) {
                this._state = state;
                t = true;
                this.cancelConfirmCountdown();
              }
            }
          }
          break;
        case TradingModel.TRADING_STATE_CONFIRMING:
          if (state === TradingModel.TRADING_STATE_CONFIRMED) {
            this._state = state;
            t = true;
          } else {
            if (state === TradingModel.TRADING_STATE_COMPLETED) {
              this._state = state;
              t = true;
              this.close();
            } else {
              if (state === TradingModel.TRADING_STATE_CANCELLED) {
                this._state = state;
                this._tradingView?.setMinimized(false);
                t = true;
                this.close();
              }
            }
          }
          break;
        case TradingModel.TRADING_STATE_CONFIRMED:
          if (state === TradingModel.TRADING_STATE_COMPLETED) {
            this._state = state;
            this._tradingView?.setMinimized(false);
            t = true;
            this.close();
          } else {
            if (state === TradingModel.TRADING_STATE_CANCELLED) {
              this._state = state;
              this._tradingView?.setMinimized(false);
              t = true;
              this.close();
            }
          }
          break;
        case TradingModel.TRADING_STATE_COMPLETED:
          if (state === TradingModel.TRADING_STATE_READY) {
            this._state = state;
            this._inventory?.onTradeActiveChanged(true);
            t = true;
          }
          break;
        case TradingModel.TRADING_STATE_CANCELLED:
          if (state === TradingModel.TRADING_STATE_READY) {
            this._state = state;
            this._inventory?.onTradeActiveChanged();
            t = true;
          } else {
            if (state === TradingModel.TRADING_STATE_RUNNING) {
              this._state = state;
              t = true;
            }
          }
          break;
        default:
          throw new Error(`Unknown trading progress state: "${this._state}"`);
      }
      if (t) this._tradingView?.updateUserInterface();
      else
        throw new Error(
          `Error assigning trading process status! States does not match: (from) ${this._state} (to) ${state}`,
        );
    }
  }
  getFurniInventoryModel() {
    return this._inventory?.furniModel ?? null;
  }
  getInventory() {
    if (this._inventory == null) throw new Error("TradingModel has been disposed.");
    return this._inventory;
  }
  updateItemGroupMaps(tradingItemListEvent, t, r) {
    this._ownUserItems.dispose();
    this._otherUserItems.dispose();
    if (tradingItemListEvent.firstUserID === this._ownUserId) {
      this._ownUserItems = t;
      this._ownUserNumItems = tradingItemListEvent.firstUserNumItems;
      this._ownUserNumCredits = tradingItemListEvent.firstUserNumCredits;
      this._otherUserItems = r;
      this._otherUserNumItems = tradingItemListEvent.secondUserNumItems;
      this._otherUserNumCredits = tradingItemListEvent.secondUserNumCredits;
    } else {
      this._ownUserItems = r;
      this._ownUserNumItems = tradingItemListEvent.secondUserNumItems;
      this._ownUserNumCredits = tradingItemListEvent.secondUserNumCredits;
      this._otherUserItems = t;
      this._otherUserNumItems = tradingItemListEvent.firstUserNumItems;
      this._otherUserNumCredits = tradingItemListEvent.firstUserNumCredits;
    }
    this._ownUserAccepts = false;
    this._otherUserAccepts = false;
    this._tradingView?.updateItemList(this._ownUserId);
    this._tradingView?.updateItemList(this._otherUserId);
    this._tradingView?.updateUserInterface();
    this._inventory?.furniModel?.updateItemLocks();
  }
  updateNftItems(ownUserNftItems, otherUserNftItems, ownUserNumNftItems, otherUserNumNftItems) {
    this._ownUserNftItems.dispose();
    this._otherUserNftItems.dispose();
    this._ownUserAccepts = false;
    this._otherUserAccepts = false;
    this._ownUserNftItems = ownUserNftItems;
    this._otherUserNftItems = otherUserNftItems;
    this._ownUserNumNftItems = ownUserNumNftItems;
    this._otherUserNumNftItems = otherUserNumNftItems;
    this._tradingView?.updateItemList(this._ownUserId);
    this._tradingView?.updateItemList(this._otherUserId);
    this._tradingView?.updateUserInterface();
    this._inventory?.collectiblesModel?.updateItemLocks();
  }
  getOwnItemIdsInTrade() {
    let e = [];
    for (let t of this._ownUserItems.getValues())
      for (let i = 0; i < t.getTotalCount(); i++) {
        let a = t.getAt(i);
        if (a != null) {
          e.push(a.ref);
        }
      }
    return e;
  }
  getWindowContainer() {
    return this._tradingView?.getWindowContainer() ?? null;
  }
  requestInitialization() {}
  subCategorySwitch(e) {
    if (this.running && this._state !== TradingModel.TRADING_STATE_READY) {
      this.requestCancelTrading();
    }
  }
  closingInventoryView() {
    if (this.running) {
      if (this.isConfirmingWeb3Trade()) {
        this._notifications?.addItem(
          this._localization?.getLocalization("tradingdialog.minimize_web3") ?? "tradingdialog.minimize_web3",
          NotificationType.INFO,
          "icon_curator_stamp_large_png",
        );
      } else {
        this.close();
      }
    }
  }
  startConfirmCountdown() {
    this._tradingView?.startConfirmCountdown();
  }
  cancelConfirmCountdown() {
    this._tradingView?.cancelConfirmCountdown();
  }
  confirmCountdownReady() {
    if (this._state === TradingModel.TRADING_STATE_COUNTDOWN) {
      this.state = TradingModel.TRADING_STATE_CONFIRMING;
    }
  }
  handleMessageEvent(messageEvent) {
    if (messageEvent instanceof TradeOpenFailedEvent) {
      if (
        messageEvent.getParser().reason === TradeOpenFailedParser.REASON_YOU_ARE_ALREADY_TRADING ||
        messageEvent.getParser().reason === TradeOpenFailedParser.REASON_OTHER_USER_ALREADY_TRADING
      ) {
        this._tradingView?.alertPopup(TradingView.ALERT_ALREADY_OPEN);
      } else {
        this._tradingView?.alertTradeOpenFailed(messageEvent);
      }
    } else if (messageEvent instanceof TradingAcceptEvent) {
      if (messageEvent.userID === this._ownUserId) {
        this._ownUserAccepts = messageEvent.userAccepts;
      } else {
        this._otherUserAccepts = messageEvent.userAccepts;
      }
      this._tradingView?.updateUserInterface();
    } else if (messageEvent instanceof TradingConfirmationEvent) this.state = TradingModel.TRADING_STATE_COUNTDOWN;
    else if (messageEvent instanceof TradingCompletedEvent) {
      if (this.isConfirmingWeb3Trade()) {
        this._notifications?.addItem(
          this._localization?.getLocalization("tradingdialog.done_messsage") ?? "tradingdialog.done_messsage",
          NotificationType.INFO,
          "icon_curator_stamp_large_png",
        );
      }
      this.state = TradingModel.TRADING_STATE_COMPLETED;
    } else if (messageEvent instanceof TradingCloseEvent) {
      if (!this.running) return;
      if (messageEvent.getParser().reason === TradingCloseParser.REASON_COMMIT_ERROR) {
        if (this._inventory?.getBoolean("trading.commiterror.enabled") ?? false) {
          this._tradingView?.windowManager.simpleAlert(
            "${inventory.trading.notification.title}",
            "${inventory.trading.notification.commiterror.caption}",
            "${inventory.trading.notification.commiterror.info}",
          );
        }
      } else {
        if (messageEvent.getParser().userID !== this._ownUserId) {
          this._tradingView?.alertPopup(TradingView.ALERT_OTHER_CANCELLED);
        }
      }
      this.close();
    } else if (messageEvent instanceof TradingOtherNotAllowedEvent)
      this._tradingView?.showOtherUserNotification("${inventory.trading.warning.others_account_disabled}");
    else if (messageEvent instanceof TradingYouAreNotAllowedEvent)
      this._tradingView?.showOwnUserNotification("${inventory.trading.warning.own_account_disabled}");
    else if (messageEvent instanceof TradeSilverSetMessageEvent) {
      let parser = messageEvent.getParser();
      this._playerSilver = parser.playerSilver;
      this._otherPlayerSilver = parser.otherPlayerSilver;
      this._tradingView?.updateUserInterface();
    } else if (messageEvent instanceof TradeSilverFeeMessageEvent) {
      this._requiredSilverFee = messageEvent.getParser().silverFee;
      this._tradingView?.updateUserInterface();
    } else if (messageEvent instanceof TradingNotOpenEvent || messageEvent instanceof TradingItemListEvent) return;
  }
  tradeFeeReached() {
    return this._playerSilver + this._otherPlayerSilver >= this._requiredSilverFee;
  }
  requestFurniViewOpen() {
    this._inventory?.toggleInventoryPage(InventoryCategory.FURNITURE);
  }
  requestOpenTrading(e) {
    this._communication?.connection.send(new OpenTradingComposer(e));
  }
  requestAddItemsToTrading(e, t, r, a, s, stuffData) {
    if (!s && e.length > 0) {
      this._communication?.connection.send(new AddItemToTradeComposer(e[e.length - 1]));
      return;
    }
    let d = [];
    for (let c of e)
      if (this.canAddItemToTrade(t, r, a, s, stuffData)) {
        d.push(c);
      }
    if (d.length === 1) {
      this._communication?.connection.send(new AddItemToTradeComposer(d[0]));
    } else {
      if (d.length > 1) {
        this._communication?.connection.send(new AddItemsToTradeComposer(d));
      }
    }
  }
  requestAddNftsToTrading(e) {
    this._communication?.connection.send(new AddNftToTradeComposer(e.map((t) => Math.trunc(t))));
  }
  canAddItemToTrade(e, t, r, a, stuffData) {
    return this._ownUserAccepts || this._ownUserItems == null
      ? false
      : this._ownUserItems.length < TradingModel.MAX_ITEMS_TO_TRADE
        ? true
        : a
          ? this._ownUserItems.getValue(TradingModel.getItemGroupKey(e, t, r, stuffData)) != null
          : false;
  }
  requestRemoveItemFromTrading(e) {
    if (this._ownUserAccepts) return;
    let length = this._ownUserItems.length;
    if (e >= length) {
      let withIndex = this._ownUserNftItems.getWithIndex(e - length);
      if (withIndex != null) {
        let o = withIndex.pop(1);
        if (o.length === 1) {
          this._communication?.connection.send(new RemoveNftFromTradeComposer(o[0]));
        }
      }
      return;
    }
    let a = this._ownUserItems.getWithIndex(e)?.peek() ?? null;
    if (a != null) {
      this._communication?.connection.send(new RemoveItemFromTradeComposer(a.id));
    }
  }
  requestAcceptTrading() {
    this._communication?.connection.send(new AcceptTradingComposer());
  }
  requestUnacceptTrading() {
    this._communication?.connection.send(new UnacceptTradingComposer());
  }
  requestConfirmAcceptTrading() {
    this.state = TradingModel.TRADING_STATE_CONFIRMED;
    this._communication?.connection.send(new ConfirmAcceptTradingComposer());
  }
  requestConfirmDeclineTrading() {
    this._communication?.connection.send(new ConfirmDeclineTradingComposer());
  }
  requestCancelTrading() {
    if (!this.isConfirmingWeb3Trade()) {
      this._communication?.connection.send(new CloseTradingComposer());
    }
  }
  addSilverFee(e) {
    this._communication?.connection.send(new SilverFeeMessageComposer(e));
  }
  isCreditFurniPresent() {
    return this._ownUserNumCredits > 0 || this._otherUserNumCredits > 0;
  }
  updateView() {}
  selectItemById(e) {}
  static getGuildFurniType(e, stuffData) {
    let r = String(e);
    let a = stuffData;
    if (!(a instanceof StringArrayStuffData)) return r;
    for (let i = 1; i < 5; i++) r += `,${a.getValue(i)}`;
    return r;
  }
  static getItemGroupKey(e, t, r, a) {
    return r === FurniCategory.POSTER
      ? `${t}poster${a.getLegacyString()}`
      : r === FurniCategory.GUILD_FURNI
        ? TradingModel.getGuildFurniType(t, a)
        : `${e ? "I" : "S"}${t}`;
  }
};
