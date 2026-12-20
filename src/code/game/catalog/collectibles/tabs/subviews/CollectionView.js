var CollectionView = class CollectionView {
  constructor(collectionsWidget, container, nftCollection) {
    this._collectionsWidget = collectionsWidget;
    this._container = container;
    this._nftCollection = nftCollection;
    this._previewer = new CollectibleProductPreviewer(
      this.productPreviewBitmap,
      this.badgeImageWidget,
      this.petImageWidget,
      this.unknownImageWindow,
      this.avatarImageWidget,
      this.placeholderImage,
      this.effectImageWidget,
      this._collectionsWidget.controller.avatarRenderManager_,
    );
    this.initHeader();
    this.initCollectionPreview();
    this.populateGridItems();
    this.productNameContainer?.addEventListener(WindowMouseEvent.OVER, this.onProductNameHover);
    this.productNameContainer?.addEventListener(WindowMouseEvent.OUT, this.onProductNameUnhover);
    this.claimButton?.addEventListener(WindowMouseEvent.CLICK, this.onClickClaim);
  }
  static {
    __name(this, "CollectionView");
  }
  static PREVIEW_STATUS_NONE = 0;
  static PREVIEW_STATUS_BONUS = 1;
  static PREVIEW_STATUS_REWARD = 2;
  static PREVIEW_STATUS_COLLECTION = 3;
  static PREVIEW_STATUS_ITEM = 4;
  static PROGRESS_BAR_UPDATE_THRESHOLD = 1e3;
  static BONUS_PROGRESS_ACTIVE_TOP_COLOR = 37130;
  static BONUS_PROGRESS_ACTIVE_BOTTOM_COLOR = 228352;
  static BONUS_PROGRESS_EXPIRED_TOP_COLOR = 4294913325;
  static BONUS_PROGRESS_EXPIRED_BOTTOM_COLOR = 4289724416;
  _gridItems = [];
  _selectedItem = null;
  _previewer;
  _previewStatus = CollectionView.PREVIEW_STATUS_NONE;
  _progressUpdateElapsed = 0;
  _disposed = false;
  _expiredBonusClaimShown = false;
  get disposed() {
    return this._disposed;
  }
  get nftCollection() {
    return this._nftCollection;
  }
  claimingFinished(isBonus, success) {
    if (
      this._previewStatus === CollectionView.PREVIEW_STATUS_REWARD ||
      this._previewStatus === CollectionView.PREVIEW_STATUS_BONUS
    ) {
      this.initCollectionPreview();
    }
  }
  updateBonusProgressBar(force = true, deltaTime = 0) {
    this._progressUpdateElapsed += deltaTime;
    if (this._previewStatus !== CollectionView.PREVIEW_STATUS_BONUS) return;
    let releasedTime = this._nftCollection.releasedTime;
    let snapshotTime = this._nftCollection.snapshotTime;
    let now = Date.now();
    if (
      force ||
      this._progressUpdateElapsed >= CollectionView.PROGRESS_BAR_UPDATE_THRESHOLD ||
      (this.hasBonusClaimWindow(releasedTime, snapshotTime) && now >= snapshotTime && !this._expiredBonusClaimShown)
    ) {
      this._progressUpdateElapsed = 0;
      if (!this.hasBonusClaimWindow(releasedTime, snapshotTime)) {
        this._expiredBonusClaimShown = false;
        if (this.completionProgressBar != null) {
          this.completionProgressBar.visible = false;
        }
        if (this.completionHeaderContainer != null) {
          this.completionHeaderContainer.height = 38;
        }
        return;
      }
      if (this.completionProgressBar != null) {
        this.completionProgressBar.visible = true;
      }
      if (this.completionHeaderContainer != null) {
        this.completionHeaderContainer.height = 60;
      }
      if (now >= snapshotTime) {
        this.showExpiredBonusClaimState(snapshotTime);
        this._expiredBonusClaimShown = true;
        return;
      }
      this._expiredBonusClaimShown = false;
      this.showActiveBonusClaimTimer(releasedTime, snapshotTime, now);
    }
  }
  hasBonusClaimWindow(releasedTime, snapshotTime) {
    return !Number.isNaN(releasedTime) && !Number.isNaN(snapshotTime) && releasedTime !== -1 && snapshotTime !== -1;
  }
  showActiveBonusClaimTimer(releasedTime, snapshotTime, now) {
    if (this.completionProgressBarTop != null) {
      this.completionProgressBarTop.color = CollectionView.BONUS_PROGRESS_ACTIVE_TOP_COLOR;
    }
    if (this.completionProgressBarBottom != null) {
      this.completionProgressBarBottom.color = CollectionView.BONUS_PROGRESS_ACTIVE_BOTTOM_COLOR;
    }
    let remaining = Math.max(0, snapshotTime - now);
    let duration = snapshotTime - releasedTime;
    let remainingRatio = duration <= 0 ? 1 : Math.min(1, Math.max(0, remaining / duration));
    let width = this.completionProgressBarPadded?.width ?? 0;
    let fillWidth = Math.trunc(width * remainingRatio);
    if (this.completionProgressBarTop != null) {
      this.completionProgressBarTop.width = fillWidth;
      this.completionProgressBarTop.invalidate();
    }
    if (this.completionProgressBarBottom != null) {
      this.completionProgressBarBottom.width = fillWidth;
      this.completionProgressBarBottom.invalidate();
    }
    if (this.completionProgressBarText != null) {
      let friendlyTime = FriendlyTime.getFriendlyTime(this.localization, remaining / 1e3);
      this.completionProgressBarText.caption = `${this.localization.getLocalizationWithParams("collectibles.preview.time_left", "")}: ${friendlyTime}`;
    }
  }
  showExpiredBonusClaimState(snapshotTime) {
    let width = this.completionProgressBarPadded?.width ?? 0;
    if (this.completionProgressBarTop != null) {
      this.completionProgressBarTop.color = CollectionView.BONUS_PROGRESS_EXPIRED_TOP_COLOR;
      this.completionProgressBarTop.width = width;
      this.completionProgressBarTop.invalidate();
    }
    if (this.completionProgressBarBottom != null) {
      this.completionProgressBarBottom.color = CollectionView.BONUS_PROGRESS_EXPIRED_BOTTOM_COLOR;
      this.completionProgressBarBottom.width = width;
      this.completionProgressBarBottom.invalidate();
    }
    let date = new Date(snapshotTime);
    let dateText = `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${String(date.getFullYear()).padStart(4, "0")}`;
    if (this.completionProgressBarText != null) {
      this.completionProgressBarText.caption = this.localization.getLocalizationWithParams(
        "collectibles.preview.bonus_claim_ended",
        "Bonus item claim period ended - %date%",
        "date",
        dateText,
      );
    }
  }
  selectItem(collectibleItemRenderer) {
    if (this._selectedItem === collectibleItemRenderer) {
      this._selectedItem.deactivate();
      this._selectedItem = null;
      this.initCollectionPreview();
      return;
    }
    this._selectedItem?.deactivate();
    this._selectedItem = collectibleItemRenderer ?? null;
    if (this._selectedItem != null) {
      this._selectedItem.activate();
      this.initMintedItemPreview(this._selectedItem.item);
      return;
    }
    this.initCollectionPreview();
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._previewer.clearPreviewer();
      this._previewer.dispose();
      this.clearInfoEntries();
      this.clearGridItems();
      this.productNameContainer?.removeEventListener(WindowMouseEvent.OVER, this.onProductNameHover);
      this.productNameContainer?.removeEventListener(WindowMouseEvent.OUT, this.onProductNameUnhover);
      this.claimButton?.removeEventListener(WindowMouseEvent.CLICK, this.onClickClaim);
    }
  }
  initHeader() {
    if (this.titleText != null) {
      this.titleText.caption = this.localization.getLocalization(
        `collectibles.set.${this._nftCollection.collectionId}`,
        this._nftCollection.collectionName,
      );
    }
    let collectedItemCount = this._nftCollection.collectedItemCount;
    let totalItemCount = this._nftCollection.totalItemCount;
    if (this.progressText != null) {
      this.progressText.caption = `${collectedItemCount}/${totalItemCount}`;
    }
    if (this.progressColorContainer != null) {
      this.progressColorContainer.color = CollectionProgressColorUtil.getColor(collectedItemCount, totalItemCount);
    }
  }
  initCollectionPreview() {
    let rewardItem = this.initRewardClaim();
    let isComplete = this._nftCollection.collectedItemCount === this._nftCollection.totalItemCount;
    if (this.collectionProgressContainer != null) {
      this.collectionProgressContainer.visible = true;
    }
    if (this.collectionProgressScoreText != null) {
      this.collectionProgressScoreText.caption = this.localization.getLocalizationWithParams(
        "collectibles.preview.score",
        "",
        "progress",
        `<font color="#00FF12">${this._nftCollection.collectionScore}</font>`,
        "goal",
        `${this._nftCollection.collectionTotalScore}`,
      );
    }
    if (this.collectionProgressRewardText != null) {
      this.collectionProgressRewardText.caption = this.localization.getLocalizationWithParams(
        isComplete ? "collectibles.preview.reward_collected" : "collectibles.preview.reward",
        "",
        "amount",
        `<font color="#FFC800">${this._nftCollection.collectionBoostScore}</font>`,
      );
    }
    if (this.productNameContainer != null) {
      this.productNameContainer.visible = false;
    }
    if (this.productProgressContainer != null) {
      this.productProgressContainer.visible = false;
    }
    this.setProductInfoVisible(false);
    if (rewardItem == null) {
      this._previewer.setPlaceholder();
    } else {
      this._collectionsWidget.controller.previewImage(new CollectionItemWrapper(rewardItem), this._previewer);
    }
  }
  initRewardClaim() {
    return this._nftCollection.canClaimBonus && this._nftCollection.bonusItem != null
      ? (this.initRewardItem(this._nftCollection.bonusItem, true, true), this._nftCollection.bonusItem)
      : this._nftCollection.canClaimReward && this._nftCollection.rewardItem != null
        ? (this.initRewardItem(this._nftCollection.rewardItem, true, false), this._nftCollection.rewardItem)
        : this._nftCollection.hasBonusItem && !this._nftCollection.bonusClaimed && this._nftCollection.bonusItem != null
          ? (this.initRewardItem(this._nftCollection.bonusItem, false, true), this._nftCollection.bonusItem)
          : this._nftCollection.hasRewardItem &&
              !this._nftCollection.rewardClaimed &&
              this._nftCollection.rewardItem != null
            ? (this.initRewardItem(this._nftCollection.rewardItem, false, false), this._nftCollection.rewardItem)
            : ((this._previewStatus = CollectionView.PREVIEW_STATUS_COLLECTION),
              this.completionContainer != null && (this.completionContainer.visible = false),
              null);
  }
  initRewardItem(collectibleItem, isClaimable, isBonus) {
    this._previewStatus = isBonus ? CollectionView.PREVIEW_STATUS_BONUS : CollectionView.PREVIEW_STATUS_REWARD;
    if (this.completionContainer != null) {
      this.completionContainer.visible = true;
    }
    if (this.completionRewardNameText != null) {
      this.completionRewardNameText.caption = this._collectionsWidget.controller.getProductName(
        new CollectionItemWrapper(collectibleItem),
      );
    }
    if (this.completionProgressBar != null) {
      this.completionProgressBar.visible = isBonus;
    }
    if (this.completionHeaderContainer != null) {
      this.completionHeaderContainer.height = isBonus ? 60 : 38;
    }
    if (isBonus) {
      this.updateBonusProgressBar();
    }
    let claimStatus = isBonus ? this._nftCollection.claimingBonusStatus : this._nftCollection.claimingRewardStatus;
    if (this.claimButton != null) {
      this.claimButton.visible = isClaimable;
      if (claimStatus === NftCollection.CLAIM_STATUS_IDLE) {
        this.claimButton.enable();
      } else {
        this.claimButton.disable();
      }
    }
  }
  onClickClaim = __name((event) => {
    if (this._collectionsWidget.activeWallet != null) {
      if (this._previewStatus === CollectionView.PREVIEW_STATUS_BONUS) {
        this._nftCollection.claimBonusAwaiting();
        this._collectionsWidget.controller.send(
          new NftCollectiblesClaimBonusItemMessageComposer(
            this._nftCollection.collectionId,
            this._collectionsWidget.activeWallet,
          ),
        );
        this._collectionsWidget.sendClaimWaitNotification();
      } else if (this._previewStatus === CollectionView.PREVIEW_STATUS_REWARD) {
        this._nftCollection.claimRewardAwaiting();
        this._collectionsWidget.controller.send(
          new NftCollectiblesClaimRewardItemMessageComposer(
            this._nftCollection.collectionId,
            this._collectionsWidget.activeWallet,
          ),
        );
        this._collectionsWidget.sendClaimWaitNotification();
      } else return;
      this.claimButton?.disable();
    }
  }, "onClickClaim");
  initMintedItemPreview(collectibleItem) {
    this._previewStatus = CollectionView.PREVIEW_STATUS_ITEM;
    if (this.completionContainer != null) {
      this.completionContainer.visible = false;
    }
    if (this.collectionProgressContainer != null) {
      this.collectionProgressContainer.visible = false;
    }
    this._previewer.clearPreviewer();
    let collectionItemWrapper = new CollectionItemWrapper(collectibleItem);
    this._collectionsWidget.controller.previewImage(collectionItemWrapper, this._previewer);
    if (this.productNameContainer != null) {
      this.productNameContainer.visible = true;
    }
    if (this.productNameText != null) {
      this.productNameText.caption = this._collectionsWidget.controller.getProductName(collectionItemWrapper);
    }
    if (this.productProgressContainer != null) {
      this.productProgressContainer.visible = true;
    }
    if (this.productProgressScoreText != null) {
      this.productProgressScoreText.caption = this.localization.getLocalizationWithParams(
        collectibleItem.amount > 0
          ? "collectibles.preview.product.complete"
          : "collectibles.preview.product.incomplete",
        "",
        "amount",
        `<font color="#FFC800">${collectibleItem.score}</font>`,
      );
    }
    this.initInfoEntries(collectibleItem);
  }
  initInfoEntries(collectibleItem) {
    this.clearInfoEntries();
    this.addInfoEntry(
      this.localization.getLocalization("collectibles.item.type"),
      this._collectionsWidget.controller.getProductType(new CollectionItemWrapper(collectibleItem)),
    );
    this.addInfoEntry(this.localization.getLocalization("collectibles.item.rarity"), collectibleItem.rarity);
    this.addInfoEntry(this.localization.getLocalization("collectibles.item.xp"), `${collectibleItem.score}`);
  }
  addInfoEntry(key, value) {
    let entry = this._collectionsWidget.productInfoEntryTemplate?.clone();
    if (entry == null) return;
    let productInfoKey = entry.findChildByName("product_info_key");
    let productInfoValue = entry.findChildByName("product_info_value");
    if (productInfoKey != null) {
      productInfoKey.caption = key;
    }
    if (productInfoValue != null) {
      productInfoValue.caption = value;
    }
    this.productInfoList?.addListItem(entry);
  }
  clearInfoEntries() {
    this.productInfoList?.removeListItems();
  }
  setProductInfoVisible(isVisible) {
    if (this.productInfoContainer != null) {
      this.productInfoContainer.visible = isVisible;
    }
  }
  onProductNameUnhover = __name((event) => {
    this.setProductInfoVisible(false);
  }, "onProductNameUnhover");
  onProductNameHover = __name((event) => {
    this.setProductInfoVisible(true);
  }, "onProductNameHover");
  populateGridItems() {
    this.clearGridItems();
    let gridItemTemplate = this._collectionsWidget.gridItemTemplate;
    for (let item of this._nftCollection.items) {
      let gridItem = gridItemTemplate?.clone();
      if (gridItem == null) continue;
      let collectibleItemRenderer = new CollectibleItemRenderer(
        this._collectionsWidget.controller,
        item,
        gridItem,
        this,
      );
      this.itemGrid?.addGridItem(gridItem);
      this._gridItems.push(collectibleItemRenderer);
    }
  }
  clearGridItems() {
    for (let itemRenderer of this._gridItems) itemRenderer.dispose();
    this._gridItems = [];
    this.itemGrid?.destroyGridItems();
  }
  get localization() {
    return this._collectionsWidget.controller.localizationManager;
  }
  get titleText() {
    return this._container.findChildByName("collection_name");
  }
  get progressColorContainer() {
    return this._container.findChildByName("progress_color");
  }
  get progressText() {
    return this._container.findChildByName("progress_text");
  }
  get completionContainer() {
    return this._container.findChildByName("bonus_or_reward_container");
  }
  get completionHeaderContainer() {
    return this._container.findChildByName("completion_header_container");
  }
  get completionRewardNameText() {
    return this._container.findChildByName("reward_furni_name");
  }
  get completionProgressBar() {
    return this._container.findChildByName("progress_bar");
  }
  get completionProgressBarPadded() {
    return this._container.findChildByName("progress_padded_bar");
  }
  get completionProgressBarTop() {
    return this._container.findChildByName("progress_bar_top");
  }
  get completionProgressBarBottom() {
    return this._container.findChildByName("progress_bar_bottom");
  }
  get completionProgressBarText() {
    return this._container.findChildByName("progress_bar_text");
  }
  get claimButton() {
    return this._container.findChildByName("claim_button");
  }
  get collectionProgressContainer() {
    return this._container.findChildByName("collection_progress_container");
  }
  get collectionProgressScoreText() {
    return this._container.findChildByName("preview_score_text");
  }
  get collectionProgressRewardText() {
    return this._container.findChildByName("preview_reward_text");
  }
  get placeholderImage() {
    return this._container.findChildByName("placeholder_image");
  }
  get productPreviewBitmap() {
    return this._container.findChildByName("product_preview");
  }
  get productNameContainer() {
    return this._container.findChildByName("product_name_container");
  }
  get productNameText() {
    return this._container.findChildByName("preview_furni_name");
  }
  get productInfoContainer() {
    return this._container.findChildByName("product_info_container");
  }
  get productInfoList() {
    return this._container.findChildByName("product_info_list");
  }
  get productProgressContainer() {
    return this._container.findChildByName("product_progress_container");
  }
  get productProgressScoreText() {
    return this._container.findChildByName("procuct_score_text");
  }
  get itemGrid() {
    return this._container.findChildByName("itemgrid_collection");
  }
  get avatarImageWidget() {
    return this._container.findChildByName("avatar_image_widget");
  }
  get badgeImageWidget() {
    return this._container.findChildByName("badge_image_widget");
  }
  get petImageWidget() {
    return this._container.findChildByName("pet_image_widget");
  }
  get effectImageWidget() {
    return this._container.findChildByName("effect_image_widget");
  }
  get unknownImageWindow() {
    return this._container.findChildByName("unknown_image");
  }
};
