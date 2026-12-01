var HotLooksModel = class HotLooksModel extends CategoryBaseModel {
  static {
    __name(this, "HotLooksModel");
  }
  static CATEGORY_HOT_LOOKS = "hot_looks";
  static CATEGORY_MY_LOOKS = "my_looks";
  static MAXIMUM_HOT_LOOKS = 20;
  _hotLooks = new Map();
  _hotLooksMessageEvent = null;
  constructor(e) {
    super(e);
    this._hotLooks.set(FigureData.MALE, []);
    this._hotLooks.set(FigureData.FEMALE, []);
    this.requestHotLooks(e);
  }
  dispose() {
    if (this._hotLooksMessageEvent != null) {
      this.controller.manager.communication?.removeHabboConnectionMessageEvent(this._hotLooksMessageEvent);
      this._hotLooksMessageEvent = null;
    }
    for (let e of this._hotLooks.values()) for (let t of e) t.dispose();
    this._hotLooks.clear();
    super.dispose();
  }
  reset() {}
  selectHotLook(e) {
    let t = this.hotLooks[e] ?? null;
    if (!(t == null || t.figure === "")) {
      this.controller.loadAvatarInEditor(t.figure, t.gender, this.controller.clubMemberLevel);
    }
  }
  get hotLooks() {
    return this._hotLooks.get(this.controller.gender) ?? [];
  }
  switchCategory(e = "") {}
  getCategoryData(e) {
    return null;
  }
  selectPart(e, t) {}
  init() {
    if (this._view == null) {
      this._view = new HotLooksView(this);
    }
    this._view.init();
    this._isInitialized = true;
  }
  requestHotLooks(e) {
    let t = e.manager.communication;
    if (t == null) return;
    this._hotLooksMessageEvent = new HotLooksMessageEvent(this.onHotLooksMessageEvent);
    t.addHabboConnectionMessageEvent(this._hotLooksMessageEvent);
    let r = new GetHotLooksMessageComposer(HotLooksModel.MAXIMUM_HOT_LOOKS);
    t.connection?.send(r);
    r.dispose();
  }
  onHotLooksMessageEvent = __name((e) => {
    for (let t of this._hotLooks.values()) {
      for (let r of t) r.dispose();
      t.length = 0;
    }
    for (let t of e.getParser().hotLooks) this.onHotLooksMessage(t);
    this._view?.update();
  }, "onHotLooksMessageEvent");
  onHotLooksMessage(e) {
    let t = this._hotLooks.get(e.gender.toUpperCase());
    t?.push(new Outfit(this.controller, e.figureString, e.gender));
  }
};
