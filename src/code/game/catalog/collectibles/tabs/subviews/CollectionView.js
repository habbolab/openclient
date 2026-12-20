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
  claimingFinished(e, t) {
    if (
      this._previewStatus === CollectionView.PREVIEW_STATUS_REWARD ||
      this._previewStatus === CollectionView.PREVIEW_STATUS_BONUS
    ) {
      this.initCollectionPreview();
    }
  }
  updateBonusProgressBar(e = true, t = 0) {
    this._progressUpdateElapsed += t;
    if (this._previewStatus !== CollectionView.PREVIEW_STATUS_BONUS) return;
    let releasedTime = this._nftCollection.releasedTime;
    let snapshotTime = this._nftCollection.snapshotTime;
    let s = Date.now();
    if (
      e ||
      this._progressUpdateElapsed >= CollectionView.PROGRESS_BAR_UPDATE_THRESHOLD ||
      (this.hasBonusClaimWindow(releasedTime, snapshotTime) && s >= snapshotTime && !this._expiredBonusClaimShown)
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
      if (s >= snapshotTime) {
        this.showExpiredBonusClaimState(snapshotTime);
        this._expiredBonusClaimShown = true;
        return;
      }
      this._expiredBonusClaimShown = false;
      this.showActiveBonusClaimTimer(releasedTime, snapshotTime, s);
    }
  }
  hasBonusClaimWindow(e, t) {
    return !Number.isNaN(e) && !Number.isNaN(t) && e !== -1 && t !== -1;
  }
  showActiveBonusClaimTimer(e, t, r) {
    if (this.completionProgressBarTop != null) {
      this.completionProgressBarTop.color = CollectionView.BONUS_PROGRESS_ACTIVE_TOP_COLOR;
    }
    if (this.completionProgressBarBottom != null) {
      this.completionProgressBarBottom.color = CollectionView.BONUS_PROGRESS_ACTIVE_BOTTOM_COLOR;
    }
    let a = Math.max(0, t - r);
    let s = t - e;
    let o = s <= 0 ? 1 : Math.min(1, Math.max(0, a / s));
    let width = this.completionProgressBarPadded?.width ?? 0;
    let c = Math.trunc(width * o);
    if (this.completionProgressBarTop != null) {
      this.completionProgressBarTop.width = c;
      this.completionProgressBarTop.invalidate();
    }
    if (this.completionProgressBarBottom != null) {
      this.completionProgressBarBottom.width = c;
      this.completionProgressBarBottom.invalidate();
    }
    if (this.completionProgressBarText != null) {
      let friendlyTime = FriendlyTime.getFriendlyTime(this.localization, a / 1e3);
      this.completionProgressBarText.caption = `${this.localization.getLocalizationWithParams("collectibles.preview.time_left", "")}: ${friendlyTime}`;
    }
  }
  showExpiredBonusClaimState(e) {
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
    let date = new Date(e);
    let a = `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${String(date.getFullYear()).padStart(4, "0")}`;
    if (this.completionProgressBarText != null) {
      this.completionProgressBarText.caption = this.localization.getLocalizationWithParams(
        "collectibles.preview.bonus_claim_ended",
        "Bonus item claim period ended - %date%",
        "date",
        a,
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
    let e = this.initRewardClaim();
    let t = this._nftCollection.collectedItemCount === this._nftCollection.totalItemCount;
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
        t ? "collectibles.preview.reward_collected" : "collectibles.preview.reward",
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
    if (e == null) {
      this._previewer.setPlaceholder();
    } else {
      this._collectionsWidget.controller.previewImage(new CollectionItemWrapper(e), this._previewer);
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
  initRewardItem(collectibleItem, t, r) {
    this._previewStatus = r ? CollectionView.PREVIEW_STATUS_BONUS : CollectionView.PREVIEW_STATUS_REWARD;
    if (this.completionContainer != null) {
      this.completionContainer.visible = true;
    }
    if (this.completionRewardNameText != null) {
      this.completionRewardNameText.caption = this._collectionsWidget.controller.getProductName(
        new CollectionItemWrapper(collectibleItem),
      );
    }
    if (this.completionProgressBar != null) {
      this.completionProgressBar.visible = r;
    }
    if (this.completionHeaderContainer != null) {
      this.completionHeaderContainer.height = r ? 60 : 38;
    }
    if (r) {
      this.updateBonusProgressBar();
    }
    let a = r ? this._nftCollection.claimingBonusStatus : this._nftCollection.claimingRewardStatus;
    if (this.claimButton != null) {
      this.claimButton.visible = t;
      if (a === NftCollection.CLAIM_STATUS_IDLE) {
        this.claimButton.enable();
      } else {
        this.claimButton.disable();
      }
    }
  }
  onClickClaim = __name((e) => {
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
  addInfoEntry(e, t) {
    let r = this._collectionsWidget.productInfoEntryTemplate?.clone();
    if (r == null) return;
    let childByName = r.findChildByName("product_info_key");
    let childByName2 = r.findChildByName("product_info_value");
    if (childByName != null) {
      childByName.caption = e;
    }
    if (childByName2 != null) {
      childByName2.caption = t;
    }
    this.productInfoList?.addListItem(r);
  }
  clearInfoEntries() {
    this.productInfoList?.removeListItems();
  }
  setProductInfoVisible(e) {
    if (this.productInfoContainer != null) {
      this.productInfoContainer.visible = e;
    }
  }
  onProductNameUnhover = __name((e) => {
    this.setProductInfoVisible(false);
  }, "onProductNameUnhover");
  onProductNameHover = __name((e) => {
    this.setProductInfoVisible(true);
  }, "onProductNameHover");
  populateGridItems() {
    this.clearGridItems();
    let gridItemTemplate = this._collectionsWidget.gridItemTemplate;
    for (let t of this._nftCollection.items) {
      let r = gridItemTemplate?.clone();
      if (r == null) continue;
      let collectibleItemRenderer = new CollectibleItemRenderer(this._collectionsWidget.controller, t, r, this);
      this.itemGrid?.addGridItem(r);
      this._gridItems.push(collectibleItemRenderer);
    }
  }
  clearGridItems() {
    for (let e of this._gridItems) e.dispose();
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
