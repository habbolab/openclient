var SpecialItemsView = class SpecialItemsView {
  static {
    __name(this, "SpecialItemsView");
  }
  static DESKTOP_WINDOW_LAYER = 1;
  static BLEND_BUFFERING = 0.1;
  static CLAIM_HEIGHT = 20;
  _disposed = false;
  _controller;
  _window;
  _pageTemplate;
  _productDisplayTemplate;
  _pages = [];
  _selectedPageButton = null;
  _itemViews = [];
  _latestDisplayKey = "";
  _visitedItems = [];
  _visitedItemCount = 0;
  _targetItemIndex = 0;
  _isAnimating = false;
  _rotationPosition = 0;
  _rotationSpeed = 0;
  _rotatingBackwards = false;
  _extraCycles = 0;
  _plaqueItemIndex = 0;
  _plaqueBlend = 1;
  _spotlightBlend = 1;
  constructor(controller) {
    this._controller = controller;
    let content = controller.catalog.assets.getAssetByName("special_items_display_xml")?.content;
    this._window =
      content != null ? controller.windowManager.buildFromXML(content, SpecialItemsView.DESKTOP_WINDOW_LAYER) : null;
    this._pageTemplate = this.pageList?.getListItemAt(0);
    this.pageList?.removeListItems();
    this._productDisplayTemplate = this.itemRotation?.removeChildAt(0);
    this.closeButton?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this.previousButton?.addEventListener(WindowMouseEvent.CLICK, this.onPreviousClick);
    this.nextButton?.addEventListener(WindowMouseEvent.CLICK, this.onNextClick);
    this.claimButton?.addEventListener(WindowMouseEvent.CLICK, this.onClaimClick);
    this._controller.registerUpdateReceiver(this, 1);
    this.hide();
  }
  get disposed() {
    return this._disposed;
  }
  get pageTemplate() {
    return this._pageTemplate;
  }
  get productDisplayTemplate() {
    return this._productDisplayTemplate;
  }
  get totalElements() {
    return this._controller?.items.length ?? 0;
  }
  displayNewData() {
    if (!(this._controller == null || this._window == null)) {
      if (this._controller.key !== this._latestDisplayKey) {
        this._window.caption =
          this.localizations?.getLocalizationWithParams(
            "special_items.title",
            "",
            "set_name",
            this.localizations?.getLocalization(`special_items.${this._controller.key}.title`, "") ?? "",
          ) ?? "";
        if (this.setTitleText != null) {
          this.setTitleText.text =
            this.localizations?.getLocalization(`special_items.${this._controller.key}.header.title`, "") ?? "";
        }
        if (this.setDescText != null) {
          this.setDescText.text =
            this.localizations?.getLocalization(`special_items.${this._controller.key}.header.desc`, "") ?? "";
        }
        this.initializePages();
        this.initializeElements();
        this.resetVisitedItems();
        this.resetToFirstElement();
      }
      this._latestDisplayKey = this._controller.key;
      this._window.activate();
      this.updateClaimState();
    }
  }
  updateClaimState() {
    let claimState = this._controller?.claimState ?? 0;
    if (claimState === SpecialItemsController.CLAIM_STATE_NOT_APPLICABLE) {
      if (this.claimSpacer != null) {
        this.claimSpacer.height = 0;
      }
      if (this.claimContainer != null) {
        this.claimContainer.visible = false;
      }
    } else {
      if (this.claimSpacer != null) {
        this.claimSpacer.height = SpecialItemsView.CLAIM_HEIGHT;
      }
      if (this.claimContainer != null) {
        this.claimContainer.visible = true;
      }
      if (this.claimButton != null) {
        if (
          claimState === SpecialItemsController.CLAIM_STATE_FETCHING ||
          claimState === SpecialItemsController.CLAIM_STATE_BROWSING
        ) {
          this.claimButton.disable();
          this.claimButton.caption = "${special_items.claim}";
        } else {
          if (claimState === SpecialItemsController.CLAIM_STATE_CLAIMABLE) {
            this.claimButton.enable();
            this.claimButton.caption = "${special_items.claim}";
          } else {
            if (claimState === SpecialItemsController.CLAIM_STATE_CLAIMED) {
              this.claimButton.disable();
              this.claimButton.caption = "${special_items.claimed}";
            }
          }
        }
      }
    }
    this.reevaluateClaimableState();
  }
  resetToFirstElement() {
    if ((this._controller?.items.length ?? 0) === 0) return;
    this.selectedPage = 0;
    let firstItem = this._controller.items[0];
    this._plaqueItemIndex = -1;
    this.setItemPlaque(firstItem);
    this._targetItemIndex = 0;
    this._isAnimating = false;
    this._rotationPosition = 0;
    this._rotationSpeed = 0;
    this._rotatingBackwards = false;
    this._extraCycles = 0;
    this.updateRotationAnimation();
    this.plaqueAndSpotlightBlend = 1;
    this.markItemVisited(this._targetItemIndex);
  }
  updateRotationAnimation() {
    for (let itemView of this._itemViews) itemView.updateRotation(this._rotationPosition);
  }
  setItemPlaque(abstractSpecialItem) {
    if (abstractSpecialItem.index === this._plaqueItemIndex) return;
    this._plaqueItemIndex = abstractSpecialItem.index;
    if (this.itemTitleText != null) {
      this.itemTitleText.text = abstractSpecialItem.name;
    }
    if (this.itemDescText != null) {
      this.itemDescText.text = abstractSpecialItem.description;
    }
    let widget = this.productIconWidget?.widget;
    if (widget != null) {
      widget.productInfo = abstractSpecialItem;
    }
  }
  navigateTo(itemIndex, keepExtraCycles = false, rotatingBackwards = false) {
    this._targetItemIndex = itemIndex;
    this.selectedPage = itemIndex;
    this.markItemVisited(itemIndex);
    if (!keepExtraCycles) {
      this._extraCycles = 0;
      rotatingBackwards = this._rotationPosition > itemIndex;
    }
    this._rotatingBackwards = rotatingBackwards;
    if (!this._isAnimating) {
      this._rotationSpeed = 0;
      this._isAnimating = true;
    }
  }
  update(deltaTime) {
    if (!this._isAnimating) return;
    let totalElements = this.totalElements;
    if (totalElements <= 0) {
      this._isAnimating = false;
      return;
    }
    let framesPerSecond = 1e3 / Math.max(deltaTime, 1);
    let distance = this._targetItemIndex - this._rotationPosition;
    if (distance > 0 && this._rotatingBackwards) {
      distance -= totalElements;
    } else {
      if (distance < 0 && !this._rotatingBackwards) {
        distance += totalElements;
      }
    }
    if ((!this._rotatingBackwards && this._extraCycles > 0) || (this._rotatingBackwards && this._extraCycles < 0)) {
      distance += this._extraCycles * totalElements;
    }
    let targetSpeed = Math.abs(distance) * 2;
    if (targetSpeed > this._rotationSpeed) {
      targetSpeed = this._rotationSpeed * 0.95 + targetSpeed * 0.05;
    } else {
      targetSpeed = this._rotationSpeed * 0.85 + targetSpeed * 0.15;
    }
    targetSpeed = Math.max(0.05, targetSpeed);
    let step = targetSpeed / framesPerSecond;
    if (this._rotatingBackwards) {
      step *= -1;
    }
    this._rotationSpeed = targetSpeed;
    if ((!this._rotatingBackwards && step > distance) || (this._rotatingBackwards && step < distance)) {
      this._isAnimating = false;
      this._rotationPosition = this._targetItemIndex;
      this._extraCycles = 0;
    } else {
      this._rotationPosition += step;
      if (this._extraCycles !== 0) {
        let wrappedDistance = distance % totalElements;
        if (this._extraCycles > 0 && !this._rotatingBackwards && step > wrappedDistance) {
          this._extraCycles -= 1;
        } else {
          if (this._extraCycles < 0 && this._rotatingBackwards && step < wrappedDistance) {
            this._extraCycles += 1;
          }
        }
      }
      if (this._rotationPosition > totalElements) {
        this._rotationPosition -= totalElements;
      } else {
        if (this._rotationPosition < 0) {
          this._rotationPosition += totalElements;
        }
      }
    }
    this.updatePlaqueAndSpotlight();
    this.updateRotationAnimation();
  }
  isShowing() {
    return this._window?.parent != null;
  }
  show() {
    if (this.isShowing()) return;
    let desktop = this._controller?.windowManager.getDesktop(SpecialItemsView.DESKTOP_WINDOW_LAYER);
    if (desktop != null && this._window != null) {
      desktop.addChild(this._window);
      this._window.center();
    }
  }
  hide() {
    if (!this.isShowing()) return;
    let desktop = this._controller?.windowManager.getDesktop(SpecialItemsView.DESKTOP_WINDOW_LAYER);
    if (desktop != null && this._window != null) {
      desktop.removeChild(this._window);
    }
  }
  dispose() {
    if (!this._disposed) {
      this.clearPages();
      this.clearElements();
      this._controller?.removeUpdateReceiver(this);
      this.closeButton?.removeEventListener(WindowMouseEvent.CLICK, this.onClose);
      this.previousButton?.removeEventListener(WindowMouseEvent.CLICK, this.onPreviousClick);
      this.nextButton?.removeEventListener(WindowMouseEvent.CLICK, this.onNextClick);
      this.claimButton?.removeEventListener(WindowMouseEvent.CLICK, this.onClaimClick);
      this._window?.dispose();
      this._pageTemplate?.dispose();
      this._productDisplayTemplate?.dispose();
      this._window = null;
      this._pageTemplate = null;
      this._productDisplayTemplate = null;
      this._controller = null;
      this._pages = [];
      this._selectedPageButton = null;
      this._itemViews = [];
      this._visitedItems = [];
      this._visitedItemCount = 0;
      this._disposed = true;
    }
  }
  get localizations() {
    return this._controller?.localizationManager ?? null;
  }
  resetVisitedItems() {
    this._visitedItemCount = 0;
    this._visitedItems = new Array(this._controller?.items.length ?? 0).fill(false);
  }
  clearPages() {
    this.pageList?.removeListItems();
    for (let page of this._pages) page.dispose();
    this._pages = [];
    this._selectedPageButton = null;
  }
  initializePages() {
    this.clearPages();
    for (let i = 0; i < this.totalElements; i++) {
      let specialItemPageButtonView = new SpecialItemPageButtonView(this, i);
      if (specialItemPageButtonView.window != null) {
        this.pageList?.addListItem(specialItemPageButtonView.window);
      }
      this._pages.push(specialItemPageButtonView);
    }
    if ((this._controller?.items.length ?? 0) > 0 && this._pages.length > 0) {
      this._selectedPageButton = this._pages[0];
      this._selectedPageButton.selected = true;
    }
  }
  clearElements() {
    for (let itemView of this._itemViews) {
      if (itemView.window != null) {
        this.itemRotation?.removeChild(itemView.window);
      }
      itemView.dispose();
    }
    this._itemViews = [];
  }
  initializeElements() {
    this.clearElements();
    for (let item of this._controller?.items ?? []) {
      let specialItemElementView = new SpecialItemElementView(this, item);
      if (specialItemElementView.window != null) {
        this.itemRotation?.addChild(specialItemElementView.window);
      }
      this._itemViews.push(specialItemElementView);
    }
  }
  updatePlaqueAndSpotlight() {
    if (!this._isAnimating) {
      this.plaqueAndSpotlightBlend = 1;
      if (this._targetItemIndex >= 0 && this._targetItemIndex < this._itemViews.length) {
        this.setItemPlaque(this._itemViews[this._targetItemIndex].item);
      }
      return;
    }
    let plaqueFocus = 0;
    if (this._plaqueItemIndex !== -1 && this._plaqueItemIndex < this._itemViews.length) {
      plaqueFocus = this._itemViews[this._plaqueItemIndex].focusValue;
    }
    if (this._plaqueItemIndex !== this._targetItemIndex && this._plaqueItemIndex !== -1 && plaqueFocus === 0) {
      this._plaqueItemIndex = -1;
    }
    if (
      this._plaqueItemIndex !== this._targetItemIndex &&
      this._extraCycles === 0 &&
      this._rotationSpeed < Math.min(2, this.totalElements - 1)
    ) {
      let targetView = this._itemViews[this._targetItemIndex];
      let focusValue = targetView?.focusValue ?? 0;
      if (focusValue > plaqueFocus && targetView != null) {
        plaqueFocus = focusValue;
        this.setItemPlaque(targetView.item);
      }
    }
    this.plaqueAndSpotlightBlend = plaqueFocus;
  }
  set plaqueAndSpotlightBlend(plaqueBlend) {
    let spotlightBlend = 0.4;
    if (plaqueBlend > 0.8) {
      spotlightBlend = 0.4 + ((plaqueBlend - 0.8) / 0.2) * 0.6;
    }
    if (
      Math.abs(this._spotlightBlend - spotlightBlend) > SpecialItemsView.BLEND_BUFFERING ||
      (spotlightBlend === 0.4 && this._spotlightBlend !== 0.4) ||
      (spotlightBlend === 1 && this._spotlightBlend !== 1)
    ) {
      this._spotlightBlend = spotlightBlend;
      if (this.spotlightBaseImg != null) {
        this.spotlightBaseImg.blend = spotlightBlend;
      }
      if (this.spotlightImg != null) {
        this.spotlightImg.blend = spotlightBlend;
      }
    }
    if (!(
      Math.abs(this._plaqueBlend - plaqueBlend) > SpecialItemsView.BLEND_BUFFERING ||
      (plaqueBlend === 0 && this._plaqueBlend !== 0) ||
      (plaqueBlend === 1 && this._plaqueBlend !== 1)
    ))
      return;
    this._plaqueBlend = plaqueBlend;
    if (this.itemTitleText != null) {
      this.itemTitleText.blend = plaqueBlend;
    }
    if (this.itemDescText != null) {
      this.itemDescText.blend = plaqueBlend;
    }
    let widget = this.productIconWidget?.widget;
    if (widget != null) {
      widget.blend = plaqueBlend;
    }
    let childByName = this.itemScrollArea?.findChildByName("_SCROLLBAR")?.findChildByName("slider_track");
    let childByName2 = childByName?.findChildByName("slider_bar");
    if (childByName != null) {
      childByName.blend = plaqueBlend;
    }
    if (childByName2 != null) {
      childByName2.blend = plaqueBlend;
    }
  }
  set selectedPage(pageIndex) {
    if (this._selectedPageButton != null) {
      this._selectedPageButton.selected = false;
      this._selectedPageButton = null;
    }
    if (pageIndex >= 0 && pageIndex < this._pages.length) {
      this._selectedPageButton = this._pages[pageIndex];
      this._selectedPageButton.selected = true;
    }
  }
  markItemVisited(itemIndex) {
    if (!(itemIndex < 0 || itemIndex >= this._visitedItems.length || this._visitedItems[itemIndex])) {
      this._visitedItems[itemIndex] = true;
      this._visitedItemCount += 1;
      if (this._visitedItemCount === this._visitedItems.length) {
        this.reevaluateClaimableState();
      }
    }
  }
  reevaluateClaimableState() {
    if ((this._controller?.claimState ?? 0) === SpecialItemsController.CLAIM_STATE_BROWSING) {
      if (!(this._visitedItems.length === 0 || this._visitedItemCount !== this._visitedItems.length)) {
        this._controller?.makeClaimable();
      }
    }
  }
  get closeButton() {
    return this._window?.findChildByName("header_button_close") ?? null;
  }
  get setTitleText() {
    return this._window?.findChildByName("set_title");
  }
  get setDescText() {
    return this._window?.findChildByName("set_desc");
  }
  get spotlightImg() {
    return this._window?.findChildByName("spotlight_img");
  }
  get itemRotation() {
    return this._window?.findChildByName("item_rotation");
  }
  get spotlightBaseImg() {
    return this._window?.findChildByName("spotlight_base_img");
  }
  get previousButton() {
    return this._window?.findChildByName("previous_button");
  }
  get nextButton() {
    return this._window?.findChildByName("next_button");
  }
  get pageList() {
    return this._window?.findChildByName("page_list");
  }
  get claimContainer() {
    return this._window?.findChildByName("claim_container");
  }
  get claimButton() {
    return this._window?.findChildByName("claim_btn");
  }
  get claimSpacer() {
    return this._window?.findChildByName("claim_spacer");
  }
  get itemTitleText() {
    return this._window?.findChildByName("item_title");
  }
  get itemDescText() {
    return this._window?.findChildByName("item_desc");
  }
  get productIconWidget() {
    return this._window?.findChildByName("product_icon");
  }
  get itemScrollArea() {
    return this._window?.findChildByName("item_scroll_area");
  }
  onClose = __name((event) => {
    this.hide();
  }, "onClose");
  onClaimClick = __name((event) => {
    if ((this._controller?.claimState ?? 0) === SpecialItemsController.CLAIM_STATE_CLAIMABLE) {
      this._controller?.makeClaim();
    }
  }, "onClaimClick");
  onNextClick = __name((event) => {
    let wasAnimatingForward = this._isAnimating && !this._rotatingBackwards;
    this.navigateTo((this._targetItemIndex + 1) % this.totalElements, true, false);
    this._extraCycles = Math.max(0, this._extraCycles);
    if (
      wasAnimatingForward &&
      ((this._rotationPosition > this._targetItemIndex - 1 && this._rotationPosition < this._targetItemIndex) ||
        (this._rotationPosition > this.totalElements - 1 && this._targetItemIndex === 0))
    ) {
      this._extraCycles += 1;
    }
  }, "onNextClick");
  onPreviousClick = __name((event) => {
    let wasAnimatingBackward = this._isAnimating && this._rotatingBackwards;
    this.navigateTo((this._targetItemIndex - 1 + this.totalElements) % this.totalElements, true, true);
    this._extraCycles = Math.min(0, this._extraCycles);
    if (
      wasAnimatingBackward &&
      this._rotationPosition > this._targetItemIndex &&
      this._rotationPosition < this._targetItemIndex + 1
    ) {
      this._extraCycles -= 1;
    }
  }, "onPreviousClick");
};
