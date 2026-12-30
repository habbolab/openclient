var GroupsOverviewView = class GroupsOverviewView {
  constructor(controller) {
    this._controller = controller;
    this._window = controller.createFrame("groups_overview");
    this._initialHeight_ = this._window.height;
    this._window.keepFullHeightVisible = true;
    this._list = new GroupsOverviewList(controller, this.listContainer);
    this.toggleListeners(true);
    this.fitToDesktop();
    this._window.center();
    this.updateInvitationCount();
  }
  static {
    __name(this, "GroupsOverviewView");
  }
  static MIN_HEIGHT = 360;
  _window;
  _initialHeight_;
  _list;
  _isSettingSearchText = false;
  _disposed = false;
  toggleListeners(attach) {
    let method = attach ? "addEventListener" : "removeEventListener";
    this._window[method](WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.fitToDesktop);
    this.groupSettingsButton[method](WindowMouseEvent.CLICK, this.onSettings);
    this.rejectAllButton[method](WindowMouseEvent.CLICK, this.onRejectAll);
    this.closeButton[method](WindowMouseEvent.CLICK, this.onClose);
    this.createGroupButton[method](WindowMouseEvent.CLICK, this.onCreateGroup);
    this.createGroupButton[method](WindowMouseEvent.OVER, this.onCreateGroupHover);
    this.createGroupButton[method](WindowMouseEvent.OUT, this.onCreateGroupHover);
    this.previousButton[method](WindowMouseEvent.CLICK, this.onPrevious);
    this.nextButton[method](WindowMouseEvent.CLICK, this.onNext);
    this.searchInput[method](WindowEvent.WINDOW_EVENT_CHANGE, this.onSearchChanged);
    this.searchInput[method](WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onSearchInputKeyDown);
    for (let i = 0; i < 6; i++) {
      let navigationItem = this.getNavigationItem(i);
      navigationItem[method](WindowMouseEvent.CLICK, this.onNavigationClick);
      navigationItem[method](WindowMouseEvent.OVER, this.onNavigationHover);
      navigationItem[method](WindowMouseEvent.OUT, this.onNavigationHover);
    }
  }
  fitToDesktop = __name(() => {
    this._window.height = Math.min(
      this._initialHeight_,
      Math.max(GroupsOverviewView.MIN_HEIGHT, this._window.desktop.height),
    );
    let navigation = this._window.findChildByName("navigation");
    let navigationScroll = this._window.findChildByName("navigation_scroll");
    let navigationItem = this.getNavigationItem(HabboGroupBrowser.INVITES);
    navigation.height = Math.max(navigationScroll.height, navigationItem.bottom + this.createGroupButton.height + 16);
    this._list.updateRowWidths();
  }, "fitToDesktop");
  show() {
    this._window.visible = true;
    this._window.activate();
  }
  hide() {
    this._window.visible = false;
  }
  get isShowing() {
    return this._window.visible;
  }
  onClose = __name(() => this.hide(), "onClose");
  onSettings = __name(() => this._controller.openInvitationSettings(), "onSettings");
  onRejectAll = __name(() => this._controller.confirmRejectAll(), "onRejectAll");
  onCreateGroup = __name(() => this._controller.createGroup(), "onCreateGroup");
  onCreateGroupHover = __name((event) => {
    this.createGroupBackground.color = event.type === WindowMouseEvent.OVER ? 4292667885 : 4294375152;
  }, "onCreateGroupHover");
  onPrevious = __name(() => this._controller.changePage(-1), "onPrevious");
  onNext = __name(() => this._controller.changePage(1), "onNext");
  onNavigationClick = __name((event) => this._controller.switchFilter(event.target.id), "onNavigationClick");
  onNavigationHover = __name((event) => {
    let mouseEvent = event;
    this.updateNavigationSelectionColor(mouseEvent.target.id, mouseEvent.type === WindowMouseEvent.OVER);
  }, "onNavigationHover");
  updateNavigationSelectionColor(index, hovering) {
    this.getNavigationSelection(index).color =
      index === this._controller.listType ? 4281827225 : hovering ? 4292667885 : 4294375152;
  }
  onSearchChanged = __name(() => {
    this.searchPlaceholder.visible = this.searchInput.text.length === 0;
    if (!this._isSettingSearchText) {
      this._controller.setSearch(this.searchInput.text);
    }
  }, "onSearchChanged");
  onSearchInputKeyDown = __name((event) => {
    if (event.keyCode === 13) {
      this._controller.runSearch();
    }
  }, "onSearchInputKeyDown");
  refreshSection() {
    for (let i = 0; i < 6; i++) {
      this.updateNavigationSelectionColor(
        i,
        this.getNavigationItem(i).testStateFlag(WindowState.WINDOW_STATE_HOVERING),
      );
      this.getNavigationLabel(i).textColor = i === this._controller.listType ? 16777215 : 4539966;
      this.getNavigationLabel(i).bold = i === this._controller.listType;
    }
    this.sectionTitle.caption = "${groups.list." + this._controller.listType + "}";
    this.sectionDescription.caption = "${groups.list.description." + this._controller.listType + "}";
    this._isSettingSearchText = true;
    this.searchInput.text = this._controller.search;
    this._isSettingSearchText = false;
    this.searchPlaceholder.visible = this.searchInput.text.length === 0;
    this.searchBorder.width = this._controller.listType === HabboGroupBrowser.INVITES ? 392 : 498;
    this.updateRejectAllButton();
  }
  setLoading(loading) {
    this.statusText.visible = loading;
    if (loading) {
      this.statusText.caption = "${groups.loading}";
    }
    WindowUtils.disableSection(this.listContainer, loading);
    WindowUtils.disableSection(this.previousButton, loading || this._controller.pageIndex === 0);
    WindowUtils.disableSection(
      this.nextButton,
      loading || this._controller.pageIndex + 1 >= this._controller.pageCount,
    );
  }
  showError(resultCode) {
    this._list.clear();
    this.statusText.visible = true;
    this.statusText.caption = "${groups.result." + resultCode + "}";
  }
  showEntries() {
    this._list.setEntries(this._controller.entries);
    this.statusText.visible = this._controller.entries.length === 0;
    this.statusText.caption = this.emptyCaption;
    this.updatePaging();
  }
  updatePaging() {
    let controller = this._controller;
    this.pageText.text = controller.localization.getLocalizationWithParams(
      "groups.page",
      "",
      "page",
      String(controller.pageIndex + 1),
      "pages",
      String(controller.pageCount),
      "total",
      String(controller.totalResultCount),
    );
    WindowUtils.disableSection(this.previousButton, controller.pageIndex === 0);
    WindowUtils.disableSection(this.nextButton, controller.pageIndex + 1 >= controller.pageCount);
    this.statusText.visible = controller.entries.length === 0;
    if (this.statusText.visible) {
      this.statusText.caption = this.emptyCaption;
    }
  }
  updateInvitationCount() {
    this.invitationCountBadge.visible = this._controller.invitationCount > 0;
    this.invitationCountText.text = String(this._controller.invitationCount);
    this.updateRejectAllButton();
  }
  updateRejectAllButton() {
    this.rejectAllButton.visible = this._controller.listType === HabboGroupBrowser.INVITES;
    WindowUtils.disableSection(
      this.rejectAllButton,
      this._controller.invitationCount === 0 || this._controller.isRejectingAll,
    );
    this._list.updateActionsDisabled();
  }
  setActionsDisabled(groupId, disabled) {
    this._list.setActionsDisabled(groupId, disabled);
  }
  removeInvitation(groupId) {
    this._list.removeInvitation(groupId);
  }
  updateGroupSummary(summary) {
    this._list.updateGroupSummary(summary);
  }
  addEntry(entry) {
    this._list.addEntry(entry);
  }
  get emptyCaption() {
    let controller = this._controller;
    return controller.search &&
      (controller.listType === HabboGroupBrowser.POPULAR || controller.listType === HabboGroupBrowser.NEW)
      ? "${groups.empty.search." + controller.listType + "}"
      : "${groups.empty}";
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.toggleListeners(false);
      this._list.dispose();
      this._window.dispose();
    }
  }
  get disposed() {
    return this._disposed;
  }
  getNavigationItem(index) {
    return this._window.findChildByName("navigation_" + index);
  }
  getNavigationSelection(index) {
    return this.getNavigationItem(index).findChildByName("selection");
  }
  getNavigationLabel(index) {
    return this.getNavigationItem(index).findChildByName("label");
  }
  get closeButton() {
    return this._window.findChildByName("header_button_close");
  }
  get groupSettingsButton() {
    return this._window.findChildByName("settings");
  }
  get rejectAllButton() {
    return this._window.findChildByName("reject_all");
  }
  get searchBorder() {
    return this._window.findChildByName("search_border");
  }
  get createGroupButton() {
    return this._window.findChildByName("create_group");
  }
  get createGroupBackground() {
    return this._window.findChildByName("create_group_background");
  }
  get listContainer() {
    return this._window.findChildByName("list_container");
  }
  get previousButton() {
    return this._window.findChildByName("previous_page");
  }
  get nextButton() {
    return this._window.findChildByName("next_page");
  }
  get searchInput() {
    return this._window.findChildByName("search_input");
  }
  get searchPlaceholder() {
    return this._window.findChildByName("search_placeholder");
  }
  get sectionTitle() {
    return this._window.findChildByName("section_title");
  }
  get sectionDescription() {
    return this._window.findChildByName("section_description");
  }
  get statusText() {
    return this._window.findChildByName("status_text");
  }
  get pageText() {
    return this._window.findChildByName("page_text");
  }
  get invitationCountText() {
    return this._window.findChildByName("invitation_count");
  }
  get invitationCountBadge() {
    return this._window.findChildByName("invitation_count_badge");
  }
};
