var HabbiconPopupController = class HabbiconPopupController {
  constructor(window, actionClickedCallback, buyClickedCallback, onHide, extraHitTest, configuration, localization) {
    this._actionClickedCallback = actionClickedCallback;
    this._buyClickedCallback = buyClickedCallback;
    this._onHide = onHide;
    this._extraHitTest = extraHitTest;
    this._configuration = configuration;
    this._localization = localization;
    this._habbiconPopupLayer = window.findChildByName("habbicon_popup_layer");
    this._popup = window.findChildByName("habbicon_item_popup");
    this._habbiconPopupContentList = window.findChildByName("habbicon_popup_content_list");
    this._habbiconPopupBackground = window.findChildByName("habbicon_popup_background");
    this._popupTitle = window.findChildByName("habbicon_popup_title");
    this._habbiconPopupDescription = window.findChildByName("habbicon_popup_description");
    this._habbiconPopupActionRow = window.findChildByName("habbicon_popup_action_row");
    this._habbiconPopupActionButton = window.findChildByName("habbicon_popup_action_button");
    this._habbiconPopupBottomBar = window.findChildByName("habbicon_popup_bottom_bar");
    this._habbiconPopupPrice = window.findChildByName("habbicon_popup_price");
    this._habbiconPopupCurrencyIcon = window.findChildByName("habbicon_popup_credits_row");
    this._habbiconPopupActivityPointsRow = window.findChildByName("habbicon_popup_activity_points_row");
    this._habbiconPopupActivityPoints = window.findChildByName("habbicon_popup_activity_points");
    this._habbiconPopupActivityPointsIcon = window.findChildByName("habbicon_popup_activity_points_icon");
    this._habbiconPopupCreditsIcon = window.findChildByName("habbicon_popup_currency_icon");
    this._habbiconPopupBuyButton = window.findChildByName("habbicon_popup_buy_button");
    this._habbiconPopupActionButton?.addEventListener(WindowMouseEvent.CLICK, this.onPopupActionButtonClicked);
    this._habbiconPopupBuyButton?.addEventListener(WindowMouseEvent.CLICK, this.onPopupBuyClicked);
    this.hide(false);
  }
  static {
    __name(this, "HabbiconPopupController");
  }
  static HABBICON_POPUP_HORIZONTAL_MARGIN = 4;
  static HABBICON_POPUP_VERTICAL_OFFSET = 2;
  static ACTION_BUTTON_COLOR = 7995440;
  _habbiconPopupLayer;
  _popup;
  _habbiconPopupContentList;
  _habbiconPopupBackground;
  _popupTitle;
  _habbiconPopupDescription;
  _habbiconPopupActionRow;
  _habbiconPopupActionButton;
  _habbiconPopupBottomBar;
  _habbiconPopupPrice;
  _habbiconPopupCurrencyIcon;
  _habbiconPopupActivityPointsRow;
  _habbiconPopupActivityPoints;
  _habbiconPopupActivityPointsIcon;
  _habbiconPopupCreditsIcon;
  _habbiconPopupBuyButton;
  _activeTile = null;
  _displayStage = null;
  _stageListenersAdded = false;
  _disposed = false;
  _ignoreClicksUntil = 0;
  showForTile(activeTile) {
    if (!(!activeTile || !activeTile.item || !this._popup || !this._habbiconPopupLayer)) {
      this._activeTile = activeTile;
      this.configurePopup(activeTile.item, HabbiconPopupMode.resolve(activeTile.item));
      this._popup.visible = true;
      this.arrangePopupLists();
      this.positionPopup(activeTile);
      this._popup.invalidate();
      this._ignoreClicksUntil = (getTimer() + 75) | 0;
    }
  }
  hide(notify = true) {
    let wasVisible = this._popup != null && this._popup.visible;
    if (this._popup) {
      this._popup.visible = false;
    }
    this._activeTile = null;
    if (notify && wasVisible && this._onHide != null) {
      this._onHide();
    }
  }
  attachToDesktop(desktopController) {
    if (this._stageListenersAdded || !desktopController) return;
    let displayObject = desktopController.getDisplayObject();
    if (!(!displayObject || !displayObject.stage)) {
      this._displayStage = displayObject.stage;
      this._displayStage.addEventListener(FlashMouseEvent.MOUSE_DOWN, this.onStageMouseDown, false, 0, true);
      this._displayStage.addEventListener(FlashMouseEvent.MOUSE_WHEEL, this.onStageMouseWheel, true, 0, true);
      this._stageListenersAdded = true;
    }
  }
  detachFromStage() {
    if (this._stageListenersAdded && this._displayStage) {
      this._displayStage.removeEventListener(FlashMouseEvent.MOUSE_DOWN, this.onStageMouseDown);
      this._displayStage.removeEventListener(FlashMouseEvent.MOUSE_WHEEL, this.onStageMouseWheel, true);
    }
    this._stageListenersAdded = false;
    this._displayStage = null;
  }
  get visible() {
    return this._popup != null && this._popup.visible;
  }
  get activeTile() {
    return this._activeTile;
  }
  configurePopup(habbiconEntryModel, mode) {
    if (
      !this._popup ||
      !this._popupTitle ||
      !this._habbiconPopupActionButton ||
      !this._habbiconPopupActionRow ||
      !this._habbiconPopupBottomBar ||
      !this._habbiconPopupDescription
    )
      return;
    this._popupTitle.caption = habbiconEntryModel?.name?.length ? habbiconEntryModel.name : "Habbicon";
    let hasDescription = mode === HabbiconPopupMode.PURCHASE || mode === HabbiconPopupMode.INFO;
    let isPurchase = mode === HabbiconPopupMode.PURCHASE;
    let showsActionRow = !isPurchase && mode !== HabbiconPopupMode.INFO;
    this._habbiconPopupDescription.visible = hasDescription;
    this._habbiconPopupBottomBar.visible = isPurchase;
    this._habbiconPopupActionRow.visible = showsActionRow;
    if (hasDescription) {
      this._habbiconPopupDescription.caption = this.resolveDescription(habbiconEntryModel, mode);
    }
    let actionCaption = "";
    switch (mode) {
      case HabbiconPopupMode.CLAIM:
        actionCaption = this.localize("habbicon_reward.claim", "Claim");
        this._habbiconPopupActionButton.color = 106753;
        break;
      case HabbiconPopupMode.REMOVE_FAVORITE:
        actionCaption = this.localize("habbicon.favourite.remove", "Remove from favourites");
        this._habbiconPopupActionButton.color = HabbiconPopupController.ACTION_BUTTON_COLOR;
        break;
      case HabbiconPopupMode.ADD_FAVORITE:
        actionCaption = this.localize("habbicon.favourite.add", "Add to favourites");
        this._habbiconPopupActionButton.color = 106753;
        break;
      default:
        if (habbiconEntryModel != null) {
          this._habbiconPopupCurrencyIcon.visible =
            habbiconEntryModel.priceCredits > 0 || habbiconEntryModel.priceActivityPoints <= 0;
          this._habbiconPopupPrice.text = Math.max(0, habbiconEntryModel.priceCredits).toString();
          this._habbiconPopupCreditsIcon.fitToSize();
          this._habbiconPopupCreditsIcon.center();
          this._habbiconPopupActivityPointsRow.visible = habbiconEntryModel.priceActivityPoints > 0;
          this._habbiconPopupActivityPoints.text = Math.max(0, habbiconEntryModel.priceActivityPoints).toString();
          this._habbiconPopupActivityPointsIcon.style = ActivityPointTypeEnum.getIconStyleFor(
            habbiconEntryModel.activityPointType,
            this._configuration,
            false,
          );
          this._habbiconPopupActivityPointsIcon.fitToSize();
          this._habbiconPopupActivityPointsIcon.center();
          let priceWidth = Math.max(
            this._habbiconPopupCurrencyIcon.visible ? this._habbiconPopupPrice.width : 0,
            this._habbiconPopupActivityPointsRow.visible ? this._habbiconPopupActivityPoints.width : 0,
          );
          this._habbiconPopupCreditsIcon.parent.x = priceWidth + 4;
          this._habbiconPopupActivityPointsIcon.parent.x = priceWidth + 4;
        }
    }
    if (showsActionRow) {
      this._habbiconPopupActionButton.caption = actionCaption;
    }
  }
  arrangePopupLists() {
    this._habbiconPopupContentList?.arrangeListItems();
    if (this._popup && "arrangeListItems" in this._popup) {
      this._popup.arrangeListItems();
    }
  }
  positionPopup(habbiconTileView) {
    if (!habbiconTileView || !habbiconTileView.window || !this._popup || !this._habbiconPopupLayer) return;
    let flashRectangle = new FlashRectangle();
    habbiconTileView.window.getGlobalRectangle(flashRectangle);
    let flashRectangle2 = new FlashRectangle();
    this._habbiconPopupLayer.getGlobalRectangle(flashRectangle2);
    let popupX = Math.trunc(flashRectangle.x - flashRectangle2.x + (flashRectangle.width - this._popup.width) * 0.5);
    let maxX = Math.trunc(
      Math.max(
        HabbiconPopupController.HABBICON_POPUP_HORIZONTAL_MARGIN,
        this._habbiconPopupLayer.width - this._popup.width - HabbiconPopupController.HABBICON_POPUP_HORIZONTAL_MARGIN,
      ),
    );
    popupX = Math.max(HabbiconPopupController.HABBICON_POPUP_HORIZONTAL_MARGIN, Math.min(maxX, popupX));
    let popupY = Math.trunc(
      flashRectangle.y -
        flashRectangle2.y -
        this._popup.height +
        HabbiconPopupController.HABBICON_POPUP_VERTICAL_OFFSET,
    );
    let maxY = Math.trunc(Math.max(0, this._habbiconPopupLayer.height - this._popup.height));
    popupY = Math.max(0, Math.min(maxY, popupY));
    this._popup.x = popupX;
    this._popup.y = popupY;
  }
  onPopupActionButtonClicked = __name((event) => {
    if (this._actionClickedCallback != null && this._activeTile?.item) {
      this._actionClickedCallback(this._activeTile, HabbiconPopupMode.resolve(this._activeTile.item));
    }
  }, "onPopupActionButtonClicked");
  onPopupBuyClicked = __name((event) => {
    if (this._buyClickedCallback != null && this._activeTile?.item) {
      this._buyClickedCallback(this._activeTile);
    }
  }, "onPopupBuyClicked");
  resolveDescription(habbiconEntryModel, mode) {
    return habbiconEntryModel == null || mode === HabbiconPopupMode.PURCHASE
      ? this.localize("habbicon.popup.desc.not_owned", "Not owned")
      : mode === HabbiconPopupMode.INFO && habbiconEntryModel.isReward
        ? habbiconEntryModel.owned || habbiconEntryModel.favorite
          ? this.localize("generic.owned", "Owned")
          : habbiconEntryModel.claimable
            ? this.localize("habbicon_reward.claim", "Claim")
            : this.localize("habbicon.popup.desc.locked", "Locked")
        : habbiconEntryModel.owned || habbiconEntryModel.favorite
          ? this.localize("generic.owned", "Owned")
          : this.localize("habbicon.popup.desc.not_owned", "Not owned");
  }
  onStageMouseDown = __name((event) => {
    if (!this.visible || getTimer() <= this._ignoreClicksUntil) return;
    let flashPoint = new FlashPoint(event.stageX, event.stageY);
    if (!(
      this.isPointInsideWindow(this._popup, flashPoint) ||
      (this._extraHitTest != null && this._extraHitTest(flashPoint))
    )) {
      this.hide();
    }
  }, "onStageMouseDown");
  onStageMouseWheel = __name((event) => {
    if (this.visible) {
      this.hide();
    }
  }, "onStageMouseWheel");
  isPointInsideWindow(windowModel, point) {
    if (!windowModel || !point) return false;
    let flashRectangle = new FlashRectangle();
    windowModel.getGlobalRectangle(flashRectangle);
    return flashRectangle.containsPoint(point);
  }
  dispose() {
    if (!this._disposed) {
      this.hide(false);
      this.detachFromStage();
      this._habbiconPopupActionButton?.removeEventListener(WindowMouseEvent.CLICK, this.onPopupActionButtonClicked);
      this._habbiconPopupBuyButton?.removeEventListener(WindowMouseEvent.CLICK, this.onPopupBuyClicked);
      this._habbiconPopupLayer = null;
      this._popup = null;
      this._habbiconPopupBackground = null;
      this._habbiconPopupContentList = null;
      this._popupTitle = null;
      this._habbiconPopupDescription = null;
      this._habbiconPopupActionRow = null;
      this._habbiconPopupActionButton = null;
      this._habbiconPopupBottomBar = null;
      this._habbiconPopupPrice = null;
      this._habbiconPopupCurrencyIcon = null;
      this._habbiconPopupActivityPointsRow = null;
      this._habbiconPopupActivityPoints = null;
      this._habbiconPopupActivityPointsIcon = null;
      this._habbiconPopupCreditsIcon = null;
      this._habbiconPopupBuyButton = null;
      this._activeTile = null;
      this._actionClickedCallback = null;
      this._buyClickedCallback = null;
      this._onHide = null;
      this._extraHitTest = null;
      this._configuration = null;
      this._localization = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  localize(key, defaultText) {
    let text = this._localization != null ? this._localization.getLocalization(key, defaultText) : defaultText;
    return text != null && text.length > 0 ? text : defaultText;
  }
};
