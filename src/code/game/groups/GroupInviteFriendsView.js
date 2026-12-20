var GroupInviteFriendsView = class GroupInviteFriendsView {
  constructor(controller) {
    this._controller = controller;
    this._window = controller.createFrame("group_invite_friends");
    this._template = this.list.removeListItemAt(0);
    this._r87a37725906256(true);
    this._window.center();
  }
  static {
    __name(this, "GroupInviteFriendsView");
  }
  static PAGE_SIZE = 50;
  static _r88860856850bc9 = [];
  _window;
  _template;
  _rows = [];
  _groupId = 0;
  _filteredFriends = [];
  _page = 0;
  _updating = false;
  _disposed = false;
  _r87a37725906256(attach) {
    let method = attach ? "addEventListener" : "removeEventListener";
    this.closeButton[method](WindowMouseEvent.CLICK, this.onClose);
    this.searchInput[method](WindowEvent.WINDOW_EVENT_CHANGE, this._ra14dfec92cdf1b);
    this.previousButton[method](WindowMouseEvent.CLICK, this.onPrevious);
    this.nextButton[method](WindowMouseEvent.CLICK, this.onNext);
  }
  show(groupId, groupName) {
    this._groupId = groupId;
    this._page = 0;
    this.groupName.text = groupName;
    this._updating = true;
    this.searchInput.text = "";
    this._updating = false;
    this._rb5f9a2a6c2bac0();
    this._window.visible = true;
    this._window.activate();
  }
  hide() {
    this._window.visible = false;
  }
  get isShowing() {
    return this._window.visible;
  }
  _rb5f9a2a6c2bac0() {
    let query = this.searchInput.text.trim().toLowerCase();
    this.searchPlaceholder.visible = this.searchInput.text.length === 0;
    let friends = this._controller.friends;
    friends.sort((friendA, friendB) => {
      let nameA = friendA.name.toLowerCase();
      let nameB = friendB.name.toLowerCase();
      return nameA < nameB ? -1 : nameA > nameB ? 1 : 0;
    });
    this._filteredFriends = friends.filter((friend) => friend.name.toLowerCase().includes(query));
    this._page = Math.min(this._page, this.pageCount - 1);
    this.showPage();
  }
  showPage() {
    this.clear();
    let start = this._page * GroupInviteFriendsView.PAGE_SIZE;
    for (let friend of this._filteredFriends.slice(start, start + GroupInviteFriendsView.PAGE_SIZE)) {
      let row = GroupInviteFriendsView._r88860856850bc9.pop() ?? new GroupInviteFriendView(this._template);
      row.initialize(this._controller, this._groupId, friend);
      this._rows.push(row);
      this.list.addListItem(row.window);
    }
    let rowWidth = this._template.width + (this.list.isScrollBarVisible ? 0 : 10);
    for (let row of this._rows) row.window.width = rowWidth;
    this.list.scrollV = 0;
    this.emptyText.visible = this._rows.length === 0;
    WindowUtils.disableSection(this.previousButton, this._page === 0);
    WindowUtils.disableSection(this.nextButton, this._page + 1 >= this.pageCount);
    this.pageText.text = this._controller.localization.getLocalizationWithParams(
      "groups.invite_friends.page",
      "",
      "page",
      String(this._page + 1),
      "pages",
      String(this.pageCount),
    );
  }
  _r2f31fc399e038c(groupId, userId) {
    if (groupId === this._groupId) {
      this._rows.find((row) => row.userId === userId)?.updateState();
    }
  }
  _r11d5cf63dff6dc() {
    for (let i = 0; i < this._filteredFriends.length; i++) {
      let listed = this._filteredFriends[i];
      let friend = this._controller.getFriend(listed.id);
      if (!friend || friend.name !== listed.name) {
        this._rb5f9a2a6c2bac0();
        return;
      }
      this._filteredFriends[i] = friend;
    }
    for (let row of this._rows) row._rcee9042fc6cc1a(this._controller.getFriend(row.userId));
  }
  onClose = __name(() => this.hide(), "onClose");
  _ra14dfec92cdf1b = __name(() => {
    if (!this._updating) {
      this._page = 0;
      this._rb5f9a2a6c2bac0();
    }
  }, "_ra14dfec92cdf1b");
  onPrevious = __name(() => {
    if (this._page > 0) {
      this._page--;
      this.showPage();
    }
  }, "onPrevious");
  onNext = __name(() => {
    if (this._page + 1 < this.pageCount) {
      this._page++;
      this.showPage();
    }
  }, "onNext");
  get pageCount() {
    return Math.max(1, Math.ceil(this._filteredFriends.length / GroupInviteFriendsView.PAGE_SIZE));
  }
  clear() {
    for (let row of this._rows) {
      this.list.removeListItem(row.window);
      row.recycle();
      GroupInviteFriendsView._r88860856850bc9.push(row);
    }
    this._rows.length = 0;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.clear();
      this._r87a37725906256(false);
      this._filteredFriends = [];
      this._template.dispose();
      this._window.dispose();
    }
  }
  get disposed() {
    return this._disposed;
  }
  get closeButton() {
    return this._window.findChildByName("header_button_close");
  }
  get list() {
    return this._window.findChildByName("friends_list");
  }
  get groupName() {
    return this._window.findChildByName("group_name");
  }
  get searchInput() {
    return this._window.findChildByName("search_input");
  }
  get searchPlaceholder() {
    return this._window.findChildByName("search_placeholder");
  }
  get emptyText() {
    return this._window.findChildByName("empty");
  }
  get previousButton() {
    return this._window.findChildByName("previous");
  }
  get nextButton() {
    return this._window.findChildByName("next");
  }
  get pageText() {
    return this._window.findChildByName("page");
  }
};
