var BadgeLeaderboardView = class BadgeLeaderboardView {
  constructor(controller, windowManager) {
    this._controller = controller;
    this._windowManager = windowManager;
    this.createWindow();
    this.hide();
  }
  static {
    __name(this, "BadgeLeaderboardView");
  }
  static DESKTOP_WINDOW_LAYER = 1;
  _disposed = false;
  _window = null;
  _ownEntryView = null;
  _rankingEntryTemplate = null;
  _entryViews = null;
  _rankTypeExtendedImageBaseY = 0;
  setDropdownOptions(options, selectionIndex) {
    let hiddenDropdown = this.hiddenDropdown;
    if (hiddenDropdown != null) {
      hiddenDropdown.procedure = null;
      hiddenDropdown.populate(options);
      hiddenDropdown.selection = selectionIndex;
      hiddenDropdown.procedure = this.onDropdownSelection;
    }
  }
  setFrameStyle(style) {
    if (this._window != null && this._window.style !== style) {
      this._window.style = style;
    }
  }
  openDropdownMenu() {
    this.hiddenDropdown?.openMenu();
    this.hiddenDropdown?.activate();
  }
  setTitle(title) {
    for (let titleText of this.titleTexts) titleText.text = title;
  }
  setInfo(assetUri, infoText) {
    if (this.rankTypeExtendedImage != null) {
      this.rankTypeExtendedImage.assetUri = assetUri;
    }
    if (this.rankTypeInfoText != null) {
      this.rankTypeInfoText.text = infoText;
    }
  }
  setRankTypeExtendedImageYOffset(yOffset) {
    if (this.rankTypeExtendedImage != null) {
      this.rankTypeExtendedImage.y = this._rankTypeExtendedImageBaseY + yOffset;
    }
  }
  setPagerEnabled(previousEnabled, nextEnabled) {
    if (this.previousButton != null) {
      if (previousEnabled) {
        this.previousButton.enable();
      } else {
        this.previousButton.disable();
      }
    }
    if (this.nextButton != null) {
      if (nextEnabled) {
        this.nextButton.enable();
      } else {
        this.nextButton.disable();
      }
    }
  }
  setEntryVisible(index, visible) {
    if (index >= 0 && index < (this._entryViews?.length ?? 0) && this._entryViews?.[index]?.window) {
      this._entryViews[index].window.visible = visible;
    }
  }
  setOwnEntryVisible(visible) {
    if (this.ownContainer != null) {
      this.ownContainer.visible = visible;
    }
  }
  hide() {
    if (!this.isShowing()) return;
    let desktop = this._windowManager?.getDesktop(BadgeLeaderboardView.DESKTOP_WINDOW_LAYER) ?? null;
    if (desktop != null && this._window != null) {
      desktop.removeChild(this._window);
    }
  }
  show() {
    if (this._window == null) return;
    if (this.isShowing()) {
      this._window.activate();
      return;
    }
    let desktop = this._windowManager?.getDesktop(BadgeLeaderboardView.DESKTOP_WINDOW_LAYER) ?? null;
    if (desktop != null) {
      desktop.addChild(this._window);
      if (this._window.parent === desktop) {
        this._window.center();
      }
      this._window.activate();
    }
  }
  isShowing() {
    return this._window != null && this._window.parent != null;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this.hide();
      if (this._entryViews != null) {
        for (let entryView of this._entryViews) entryView.dispose();
        this._entryViews = null;
      }
      this._rankingEntryTemplate?.dispose();
      this._rankingEntryTemplate = null;
      this._ownEntryView?.dispose();
      this._ownEntryView = null;
      this._window?.dispose();
      this._window = null;
      this._controller = null;
      this._windowManager = null;
      this._disposed = true;
    }
  }
  get ownEntryView() {
    return this._ownEntryView;
  }
  get entryViews() {
    return this._entryViews ?? [];
  }
  createWindow() {
    if (this._window != null || this._controller == null || this._windowManager == null) return;
    let content = this._controller.assets.getAssetByName("badge_leaderboard_view")?.content;
    this._window =
      content != null ? this._windowManager.buildFromXML(content, BadgeLeaderboardView.DESKTOP_WINDOW_LAYER) : null;
    if (this._window != null) {
      this._rankTypeExtendedImageBaseY = this.rankTypeExtendedImage?.y ?? 0;
      this.closeButton.procedure = this.onClose;
      this.dropdownRegion.procedure = this.onDropdownOpen;
      this.dropdownOpener.procedure = this.onDropdownOpen;
      this.hiddenDropdown.procedure = this.onDropdownSelection;
      this.previousButton.procedure = this.onPreviousPage;
      this.nextButton.procedure = this.onNextPage;
      this._rankingEntryTemplate = this.rankingList?.getListItemByName("entry_template");
      if (this._rankingEntryTemplate != null) {
        this.rankingList?.removeListItem(this._rankingEntryTemplate);
      }
      this._entryViews = [];
      for (let i = 0; i < BadgeLeaderboardController.PAGE_SIZE; i++) {
        let badgeLeaderboardEntryView = new BadgeLeaderboardEntryView(this._rankingEntryTemplate?.clone());
        badgeLeaderboardEntryView.profileRegion.id = i;
        badgeLeaderboardEntryView.profileRegion.procedure = this.onProfileClicked;
        if (badgeLeaderboardEntryView.window != null) {
          badgeLeaderboardEntryView.window.visible = false;
          this.rankingList?.addListItem(badgeLeaderboardEntryView.window);
        }
        this._entryViews.push(badgeLeaderboardEntryView);
      }
      this._ownEntryView = new BadgeLeaderboardEntryView(this.ownContainer, false, "rank_own");
      this._ownEntryView.profileRegion.id = -1;
      this._ownEntryView.profileRegion.procedure = this.onProfileClicked;
      if (this.ownContainer != null) {
        this.ownContainer.visible = false;
      }
    }
  }
  get closeButton() {
    return this._window?.findChildByTag("close") ?? null;
  }
  get titleTexts() {
    return [
      this._window?.findChildByName("title_txt_shadow_0"),
      this._window?.findChildByName("title_txt_shadow_1"),
      this._window?.findChildByName("title_txt_shadow_2"),
      this._window?.findChildByName("title_txt_shadow_3"),
      this._window?.findChildByName("title_txt"),
    ].filter((text) => text != null);
  }
  get dropdownRegion() {
    return this._window?.findChildByName("dropdown_region");
  }
  get dropdownOpener() {
    return this._window?.findChildByName("dropdown_opener");
  }
  get hiddenDropdown() {
    return this._window?.findChildByName("hidden_dropdown");
  }
  get rankTypeExtendedImage() {
    return this._window?.findChildByName("rank_type_extended_img");
  }
  get rankTypeInfoText() {
    return this._window?.findChildByName("rank_type_info");
  }
  get rankingList() {
    return this._window?.findChildByName("ranking_list");
  }
  get ownContainer() {
    return this._window?.findChildByName("own_container");
  }
  get previousButton() {
    return this._window?.findChildByName("previous_btn");
  }
  get nextButton() {
    return this._window?.findChildByName("next_btn");
  }
  onClose = __name((windowEvent, windowModel) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.hide();
    }
  }, "onClose");
  onDropdownOpen = __name((windowEvent, windowModel) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._controller?.onDropdownOpenClicked();
    }
  }, "onDropdownOpen");
  onDropdownSelection = __name((windowEvent, windowModel) => {
    if (windowEvent.type === WindowEvent.WINDOW_EVENT_SELECTED) {
      this._controller?.onDropdownSelectionChanged(this.hiddenDropdown?.selection ?? 0);
    }
  }, "onDropdownSelection");
  onPreviousPage = __name((windowEvent, windowModel) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._controller?.onPreviousPageClicked();
    }
  }, "onPreviousPage");
  onNextPage = __name((windowEvent, windowModel) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._controller?.onNextPageClicked();
    }
  }, "onNextPage");
  onProfileClicked = __name((windowEvent, windowModel) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._controller?.onProfileRegionClicked(windowModel.id);
    }
  }, "onProfileClicked");
};
