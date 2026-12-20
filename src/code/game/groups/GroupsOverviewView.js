var GroupsOverviewView = class {
  constructor(controller) {
    this._controller = controller;
    this._window = controller.createFrame("groups_overview");
    this._list = new GroupsOverviewList(controller, this._r4aca681c0d5ead);
    this._r87a37725906256(true);
    this._window.center();
    this._r873d88e2ffb96e();
  }
  static {
    __name(this, "GroupsOverviewView");
  }
  _window;
  _list;
  _r9317b48880feca = false;
  _disposed = false;
  _r87a37725906256(attach) {
    let method = attach ? "addEventListener" : "removeEventListener";
    this._rd6026d798fbf78[method](WindowMouseEvent.CLICK, this.onSettings);
    this._r913f3f565bc567[method](WindowMouseEvent.CLICK, this._r05ac8502296b3e);
    this.closeButton[method](WindowMouseEvent.CLICK, this.onClose);
    this._r6fd19805bcb7ec[method](WindowMouseEvent.CLICK, this._rae73589239fe17);
    this._r6fd19805bcb7ec[method](WindowMouseEvent.OVER, this._r18eaea69e7592c);
    this._r6fd19805bcb7ec[method](WindowMouseEvent.OUT, this._r18eaea69e7592c);
    this.previousButton[method](WindowMouseEvent.CLICK, this.onPrevious);
    this.nextButton[method](WindowMouseEvent.CLICK, this.onNext);
    this.searchInput[method](WindowEvent.WINDOW_EVENT_CHANGE, this.onSearchChanged);
    this.searchInput[method](WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this._rce799ff485962f);
    for (let i = 0; i < 6; i++) {
      let navigationItem = this._re45ddce0a2a0fb(i);
      navigationItem[method](WindowMouseEvent.CLICK, this._ra6860fc390623e);
      navigationItem[method](WindowMouseEvent.OVER, this._r965b3f813b2ff5);
      navigationItem[method](WindowMouseEvent.OUT, this._r965b3f813b2ff5);
    }
  }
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
  onSettings = __name(() => this._controller._r6798271014b170(), "onSettings");
  _r05ac8502296b3e = __name(() => this._controller._re5a6cd9e780296(), "_r05ac8502296b3e");
  _rae73589239fe17 = __name(() => this._controller.createGroup(), "_rae73589239fe17");
  _r18eaea69e7592c = __name((event) => {
    this._r4977464705bf17.color = event.type === WindowMouseEvent.OVER ? 4292667885 : 4294375152;
  }, "_r18eaea69e7592c");
  onPrevious = __name(() => this._controller._r0dc84b238e8cc7(-1), "onPrevious");
  onNext = __name(() => this._controller._r0dc84b238e8cc7(1), "onNext");
  _ra6860fc390623e = __name((event) => this._controller._rf61bc14e417e21(event.target.id), "_ra6860fc390623e");
  _r965b3f813b2ff5 = __name((event) => {
    let mouseEvent = event;
    this._rbd6867c0c4ba4b(mouseEvent.target.id, mouseEvent.type === WindowMouseEvent.OVER);
  }, "_r965b3f813b2ff5");
  _rbd6867c0c4ba4b(index, hovering) {
    this._rb4180db0b6473b(index).color =
      index === this._controller._r29479b22697430 ? 4281827225 : hovering ? 4292667885 : 4294375152;
  }
  onSearchChanged = __name(() => {
    this.searchPlaceholder.visible = this.searchInput.text.length === 0;
    if (!this._r9317b48880feca) {
      this._controller._r5bca366628dcf2(this.searchInput.text);
    }
  }, "onSearchChanged");
  _rce799ff485962f = __name((event) => {
    if (event.keyCode === 13) {
      this._controller._r40b8dd90f85489();
    }
  }, "_rce799ff485962f");
  _r910673c045d2f1() {
    for (let i = 0; i < 6; i++) {
      this._rbd6867c0c4ba4b(i, this._re45ddce0a2a0fb(i).testStateFlag(WindowState.WINDOW_STATE_HOVERING));
      this._r1068ec982b693f(i).textColor = i === this._controller._r29479b22697430 ? 16777215 : 4539966;
      this._r1068ec982b693f(i).bold = i === this._controller._r29479b22697430;
    }
    this.sectionTitle.caption = "${groups.list." + this._controller._r29479b22697430 + "}";
    this._rcdcb22e2d618b3.caption = "${groups.list.description." + this._controller._r29479b22697430 + "}";
    this._r9317b48880feca = true;
    this.searchInput.text = this._controller.search;
    this._r9317b48880feca = false;
    this.searchPlaceholder.visible = this.searchInput.text.length === 0;
    this.searchBorder.width = this._controller._r29479b22697430 === HabboGroupBrowser._r5d98e69577a1e4 ? 392 : 498;
    this._r2deaebabbb77e0();
  }
  _r50f00f6bf9b58c(loading) {
    this.statusText.visible = loading;
    if (loading) {
      this.statusText.caption = "${groups.loading}";
    }
    WindowUtils.disableSection(this._r4aca681c0d5ead, loading);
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
  _r0c69eb42798070() {
    this._list._r0ac601c0d7e5f9(this._controller.entries);
    this.statusText.visible = this._controller.entries.length === 0;
    this.statusText.caption = this._rc08b49dc36316a;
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
      String(controller._r64bc5e13ca9876),
    );
    WindowUtils.disableSection(this.previousButton, controller.pageIndex === 0);
    WindowUtils.disableSection(this.nextButton, controller.pageIndex + 1 >= controller.pageCount);
    this.statusText.visible = controller.entries.length === 0;
    if (this.statusText.visible) {
      this.statusText.caption = this._rc08b49dc36316a;
    }
  }
  _r873d88e2ffb96e() {
    this._r70feb806a6be7b.visible = this._controller._r95e301e53ba056 > 0;
    this._re5ff83a4a97df1.text = String(this._controller._r95e301e53ba056);
    this._r2deaebabbb77e0();
  }
  _r2deaebabbb77e0() {
    this._r913f3f565bc567.visible = this._controller._r29479b22697430 === HabboGroupBrowser._r5d98e69577a1e4;
    WindowUtils.disableSection(
      this._r913f3f565bc567,
      this._controller._r95e301e53ba056 === 0 || this._controller._re290057eafffdf,
    );
    this._list._r4c8bc238756907();
  }
  _rc89e32e6426729(groupId, disabled) {
    this._list._rc89e32e6426729(groupId, disabled);
  }
  _rde1a57a0731286(groupId) {
    this._list._rde1a57a0731286(groupId);
  }
  _ra95c81d45e15ff(summary) {
    this._list._ra95c81d45e15ff(summary);
  }
  _r1a725ed4733423(entry) {
    this._list._r1a725ed4733423(entry);
  }
  get _rc08b49dc36316a() {
    let controller = this._controller;
    return controller.search &&
      (controller._r29479b22697430 === HabboGroupBrowser._r3e251f92f49029 ||
        controller._r29479b22697430 === HabboGroupBrowser.NEW)
      ? "${groups.empty.search." + controller._r29479b22697430 + "}"
      : "${groups.empty}";
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._r87a37725906256(false);
      this._list.dispose();
      this._window.dispose();
    }
  }
  get disposed() {
    return this._disposed;
  }
  _re45ddce0a2a0fb(index) {
    return this._window.findChildByName("navigation_" + index);
  }
  _rb4180db0b6473b(index) {
    return this._re45ddce0a2a0fb(index).findChildByName("selection");
  }
  _r1068ec982b693f(index) {
    return this._re45ddce0a2a0fb(index).findChildByName("label");
  }
  get closeButton() {
    return this._window.findChildByName("header_button_close");
  }
  get _rd6026d798fbf78() {
    return this._window.findChildByName("settings");
  }
  get _r913f3f565bc567() {
    return this._window.findChildByName("reject_all");
  }
  get searchBorder() {
    return this._window.findChildByName("search_border");
  }
  get _r6fd19805bcb7ec() {
    return this._window.findChildByName("create_group");
  }
  get _r4977464705bf17() {
    return this._window.findChildByName("create_group_background");
  }
  get _r4aca681c0d5ead() {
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
  get _rcdcb22e2d618b3() {
    return this._window.findChildByName("section_description");
  }
  get statusText() {
    return this._window.findChildByName("status_text");
  }
  get pageText() {
    return this._window.findChildByName("page_text");
  }
  get _re5ff83a4a97df1() {
    return this._window.findChildByName("invitation_count");
  }
  get _r70feb806a6be7b() {
    return this._window.findChildByName("invitation_count_badge");
  }
};
