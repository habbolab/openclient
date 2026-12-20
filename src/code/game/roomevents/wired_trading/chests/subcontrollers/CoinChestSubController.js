var CoinChestSubController = class CoinChestSubController extends AbstractChestSubController {
  static {
    __name(this, "CoinChestSubController");
  }
  static DARK_THEME_CHEST_NAMES = ["wf_storage_coins1"];
  static CHEST_STATES = CoinChestSubController.initChestStates();
  static initChestStates() {
    let habboMap = new HabboMap();
    habboMap.add(0, "zero");
    habboMap.add(1, "low");
    habboMap.add(20, "medium");
    habboMap.add(100, "high");
    return habboMap;
  }
  _view;
  _coins = 0;
  _chestState = "";
  _chestTheme = "";
  _classNameCache = null;
  constructor(parentController) {
    super(parentController);
    this._view = this.roomEvents.getXmlWindow("coins_chest_contents");
    this.addMessageEvent(new CoinsChestContentsMessageEvent((event) => this.onCoinsMessage(event)));
    this.withdrawInput.restrict = "0-9";
    this.withdrawButton.addEventListener(WindowMouseEvent.CLICK, this.onWithdrawClick);
  }
  onWithdrawClick = __name(() => {
    let amount = Number.parseInt(this.withdrawInput.text, 10);
    if (!Number.isNaN(amount)) {
      this.parentController.send(new WithdrawCoinsFromChestMessageComposer(this.viewingChestId, amount));
    }
  }, "onWithdrawClick");
  onCoinsMessage(coinsChestContentsMessageEvent) {
    let parser = ClassUtils.getParserAs(coinsChestContentsMessageEvent, CoinsChestContentsMessageParser);
    if (parser == null) return;
    let chestId = parser.chestId;
    if (parser.isUpdate) {
      if (this.parentController.activeChestId !== chestId) return;
      this._coins = parser.coins;
    } else {
      if (this.parentController.requestedChestId !== chestId) return;
      this._coins = parser.coins;
      this._chestState = CoinChestSubController.CHEST_STATES.getValue(0);
      this._classNameCache = null;
      this.parentController.setOpenStatus(chestId, this);
    }
    this.coinAmountText.text = String(parser.coins);
    this.balanceContainerList.x = this.balanceContainerList.parent.width / 2 - this.balanceContainerList.width / 2;
    this._chestState = CoinChestSubController.CHEST_STATES.getValue(0);
    for (let threshold of CoinChestSubController.CHEST_STATES.getKeys())
      if (parser.coins >= threshold) {
        this._chestState = CoinChestSubController.CHEST_STATES.getValue(threshold);
      }
    this.backgroundImage.assetUri = `wired_chests_images_${this._chestTheme}_coins_chest_balance_${this._chestState}`;
    this.wrapperView.updateUI();
  }
  get type() {
    return WiredChestType.TYPE_COIN;
  }
  get title() {
    return this.localize("wiredchests.coin_chest");
  }
  get view() {
    return this._view;
  }
  get isEmpty() {
    return this._coins <= 0;
  }
  get itemCount() {
    return this._coins;
  }
  clear() {
    this._coins = 0;
    super.clear();
  }
  updateUI() {
    RoomEventsUtil.disableSection(this.withdrawButton, !this.canWithdraw || this.isEmpty);
    this._chestTheme = CoinChestSubController.DARK_THEME_CHEST_NAMES.indexOf(this.className) !== -1 ? "dark" : "light";
    this.backgroundImage.assetUri = `wired_chests_images_${this._chestTheme}_coins_chest_balance_${this._chestState}`;
  }
  get className() {
    if (this._classNameCache != null) return this._classNameCache;
    if (this.wrapperView.viewingChestFurni == null) {
      this._classNameCache = "";
      return this._classNameCache;
    }
    let number =
      this.wrapperView.viewingChestFurni.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) ?? 0;
    let floorItemData = this.parentController.sessionDataManager.getFloorItemData(number);
    return floorItemData == null
      ? ((this._classNameCache = ""), this._classNameCache)
      : ((this._classNameCache = floorItemData.className), this._classNameCache);
  }
  get allowResizing() {
    return false;
  }
  dispose() {
    if (!this.disposed) {
      this._view?.dispose();
      this._view = null;
      super.dispose();
    }
  }
  get coinAmountText() {
    return this._view.findChildByName("coins_amount_txt");
  }
  get balanceContainerList() {
    return this._view.findChildByName("balance_container");
  }
  get backgroundImage() {
    return this._view.findChildByName("bg_img");
  }
  get withdrawInput() {
    return this._view.findChildByName("withdraw_input");
  }
  get withdrawButton() {
    return this._view.findChildByName("withdraw_btn");
  }
};
