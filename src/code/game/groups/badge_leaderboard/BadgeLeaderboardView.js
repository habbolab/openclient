var BadgeLeaderboardView = class BadgeLeaderboardView {
  constructor(e, t) {
    this._controller = e;
    this._windowManager = t;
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
  setDropdownOptions(e, t) {
    let r = this.hiddenDropdown;
    if (r != null) {
      r.procedure = null;
      r.populate(e);
      r.selection = t;
      r.procedure = this.onDropdownSelection;
    }
  }
  setFrameStyle(e) {
    if (this._window != null && this._window.style !== e) {
      this._window.style = e;
    }
  }
  openDropdownMenu() {
    this.hiddenDropdown?.openMenu();
    this.hiddenDropdown?.activate();
  }
  setTitle(e) {
    for (let t of this.titleTexts) t.text = e;
  }
  setInfo(e, t) {
    if (this.rankTypeExtendedImage != null) {
      this.rankTypeExtendedImage.assetUri = e;
    }
    if (this.rankTypeInfoText != null) {
      this.rankTypeInfoText.text = t;
    }
  }
  setRankTypeExtendedImageYOffset(e) {
    if (this.rankTypeExtendedImage != null) {
      this.rankTypeExtendedImage.y = this._rankTypeExtendedImageBaseY + e;
    }
  }
  setPagerEnabled(e, t) {
    if (this.previousButton != null) {
      if (e) {
        this.previousButton.enable();
      } else {
        this.previousButton.disable();
      }
    }
    if (this.nextButton != null) {
      if (t) {
        this.nextButton.enable();
      } else {
        this.nextButton.disable();
      }
    }
  }
  setEntryVisible(e, t) {
    if (e >= 0 && e < (this._entryViews?.length ?? 0) && this._entryViews?.[e]?.window) {
      this._entryViews[e].window.visible = t;
    }
  }
  setOwnEntryVisible(e) {
    if (this.ownContainer != null) {
      this.ownContainer.visible = e;
    }
  }
  hide() {
    if (!this.isShowing()) return;
    let e = this._windowManager?.getDesktop(BadgeLeaderboardView.DESKTOP_WINDOW_LAYER) ?? null;
    if (e != null && this._window != null) {
      e.removeChild(this._window);
    }
  }
  show() {
    if (this._window == null) return;
    if (this.isShowing()) {
      this._window.activate();
      return;
    }
    let e = this._windowManager?.getDesktop(BadgeLeaderboardView.DESKTOP_WINDOW_LAYER) ?? null;
    if (e != null) {
      e.addChild(this._window);
      if (this._window.parent === e) {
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
        for (let e of this._entryViews) e.dispose();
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
    let t = this._controller.assets.getAssetByName("badge_leaderboard_view")?.content;
    this._window = t != null ? this._windowManager.buildFromXML(t, BadgeLeaderboardView.DESKTOP_WINDOW_LAYER) : null;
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
      for (let r = 0; r < BadgeLeaderboardController.PAGE_SIZE; r++) {
        let a = new BadgeLeaderboardEntryView(this._rankingEntryTemplate?.clone());
        a.profileRegion.id = r;
        a.profileRegion.procedure = this.onProfileClicked;
        if (a.window != null) {
          a.window.visible = false;
          this.rankingList?.addListItem(a.window);
        }
        this._entryViews.push(a);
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
    ].filter((e) => e != null);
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
  onClose = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.hide();
    }
  }, "onClose");
  onDropdownOpen = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._controller?.onDropdownOpenClicked();
    }
  }, "onDropdownOpen");
  onDropdownSelection = __name((e, t) => {
    if (e.type === WindowEvent.WINDOW_EVENT_SELECTED) {
      this._controller?.onDropdownSelectionChanged(this.hiddenDropdown?.selection ?? 0);
    }
  }, "onDropdownSelection");
  onPreviousPage = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._controller?.onPreviousPageClicked();
    }
  }, "onPreviousPage");
  onNextPage = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._controller?.onNextPageClicked();
    }
  }, "onNextPage");
  onProfileClicked = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._controller?.onProfileRegionClicked(t.id);
    }
  }, "onProfileClicked");
};
