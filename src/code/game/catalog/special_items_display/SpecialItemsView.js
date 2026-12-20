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
    let e = this._controller.items[0];
    this._plaqueItemIndex = -1;
    this.setItemPlaque(e);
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
    for (let e of this._itemViews) e.updateRotation(this._rotationPosition);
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
  navigateTo(e, t = false, rotatingBackwards = false) {
    this._targetItemIndex = e;
    this.selectedPage = e;
    this.markItemVisited(e);
    if (!t) {
      this._extraCycles = 0;
      rotatingBackwards = this._rotationPosition > e;
    }
    this._rotatingBackwards = rotatingBackwards;
    if (!this._isAnimating) {
      this._rotationSpeed = 0;
      this._isAnimating = true;
    }
  }
  update(e) {
    if (!this._isAnimating) return;
    let totalElements = this.totalElements;
    if (totalElements <= 0) {
      this._isAnimating = false;
      return;
    }
    let r = 1e3 / Math.max(e, 1);
    let a = this._targetItemIndex - this._rotationPosition;
    if (a > 0 && this._rotatingBackwards) {
      a -= totalElements;
    } else {
      if (a < 0 && !this._rotatingBackwards) {
        a += totalElements;
      }
    }
    if ((!this._rotatingBackwards && this._extraCycles > 0) || (this._rotatingBackwards && this._extraCycles < 0)) {
      a += this._extraCycles * totalElements;
    }
    let s = Math.abs(a) * 2;
    if (s > this._rotationSpeed) {
      s = this._rotationSpeed * 0.95 + s * 0.05;
    } else {
      s = this._rotationSpeed * 0.85 + s * 0.15;
    }
    s = Math.max(0.05, s);
    let d = s / r;
    if (this._rotatingBackwards) {
      d *= -1;
    }
    this._rotationSpeed = s;
    if ((!this._rotatingBackwards && d > a) || (this._rotatingBackwards && d < a)) {
      this._isAnimating = false;
      this._rotationPosition = this._targetItemIndex;
      this._extraCycles = 0;
    } else {
      this._rotationPosition += d;
      if (this._extraCycles !== 0) {
        let c = a % totalElements;
        if (this._extraCycles > 0 && !this._rotatingBackwards && d > c) {
          this._extraCycles -= 1;
        } else {
          if (this._extraCycles < 0 && this._rotatingBackwards && d < c) {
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
    for (let e of this._pages) e.dispose();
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
    for (let e of this._itemViews) {
      if (e.window != null) {
        this.itemRotation?.removeChild(e.window);
      }
      e.dispose();
    }
    this._itemViews = [];
  }
  initializeElements() {
    this.clearElements();
    for (let e of this._controller?.items ?? []) {
      let specialItemElementView = new SpecialItemElementView(this, e);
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
    let e = 0;
    if (this._plaqueItemIndex !== -1 && this._plaqueItemIndex < this._itemViews.length) {
      e = this._itemViews[this._plaqueItemIndex].focusValue;
    }
    if (this._plaqueItemIndex !== this._targetItemIndex && this._plaqueItemIndex !== -1 && e === 0) {
      this._plaqueItemIndex = -1;
    }
    if (
      this._plaqueItemIndex !== this._targetItemIndex &&
      this._extraCycles === 0 &&
      this._rotationSpeed < Math.min(2, this.totalElements - 1)
    ) {
      let t = this._itemViews[this._targetItemIndex];
      let focusValue = t?.focusValue ?? 0;
      if (focusValue > e && t != null) {
        e = focusValue;
        this.setItemPlaque(t.item);
      }
    }
    this.plaqueAndSpotlightBlend = e;
  }
  set plaqueAndSpotlightBlend(plaqueBlend) {
    let t = 0.4;
    if (plaqueBlend > 0.8) {
      t = 0.4 + ((plaqueBlend - 0.8) / 0.2) * 0.6;
    }
    if (
      Math.abs(this._spotlightBlend - t) > SpecialItemsView.BLEND_BUFFERING ||
      (t === 0.4 && this._spotlightBlend !== 0.4) ||
      (t === 1 && this._spotlightBlend !== 1)
    ) {
      this._spotlightBlend = t;
      if (this.spotlightBaseImg != null) {
        this.spotlightBaseImg.blend = t;
      }
      if (this.spotlightImg != null) {
        this.spotlightImg.blend = t;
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
  set selectedPage(e) {
    if (this._selectedPageButton != null) {
      this._selectedPageButton.selected = false;
      this._selectedPageButton = null;
    }
    if (e >= 0 && e < this._pages.length) {
      this._selectedPageButton = this._pages[e];
      this._selectedPageButton.selected = true;
    }
  }
  markItemVisited(e) {
    if (!(e < 0 || e >= this._visitedItems.length || this._visitedItems[e])) {
      this._visitedItems[e] = true;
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
  onClose = __name((e) => {
    this.hide();
  }, "onClose");
  onClaimClick = __name((e) => {
    if ((this._controller?.claimState ?? 0) === SpecialItemsController.CLAIM_STATE_CLAIMABLE) {
      this._controller?.makeClaim();
    }
  }, "onClaimClick");
  onNextClick = __name((e) => {
    let t = this._isAnimating && !this._rotatingBackwards;
    this.navigateTo((this._targetItemIndex + 1) % this.totalElements, true, false);
    this._extraCycles = Math.max(0, this._extraCycles);
    if (
      t &&
      ((this._rotationPosition > this._targetItemIndex - 1 && this._rotationPosition < this._targetItemIndex) ||
        (this._rotationPosition > this.totalElements - 1 && this._targetItemIndex === 0))
    ) {
      this._extraCycles += 1;
    }
  }, "onNextClick");
  onPreviousClick = __name((e) => {
    let t = this._isAnimating && this._rotatingBackwards;
    this.navigateTo((this._targetItemIndex - 1 + this.totalElements) % this.totalElements, true, true);
    this._extraCycles = Math.min(0, this._extraCycles);
    if (t && this._rotationPosition > this._targetItemIndex && this._rotationPosition < this._targetItemIndex + 1) {
      this._extraCycles -= 1;
    }
  }, "onPreviousClick");
};
