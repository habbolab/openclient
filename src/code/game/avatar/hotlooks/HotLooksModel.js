var HotLooksModel = class HotLooksModel extends CategoryBaseModel {
  static {
    __name(this, "HotLooksModel");
  }
  static CATEGORY_HOT_LOOKS = "hot_looks";
  static CATEGORY_MY_LOOKS = "my_looks";
  static MAXIMUM_HOT_LOOKS = 20;
  _hotLooks = new Map();
  _hotLooksMessageEvent = null;
  constructor(avatarEditor) {
    super(avatarEditor);
    this._hotLooks.set(FigureData.MALE, []);
    this._hotLooks.set(FigureData.FEMALE, []);
    this.requestHotLooks(avatarEditor);
  }
  dispose() {
    if (this._hotLooksMessageEvent != null) {
      this.controller.manager.communication?.removeHabboConnectionMessageEvent(this._hotLooksMessageEvent);
      this._hotLooksMessageEvent = null;
    }
    for (let outfits of this._hotLooks.values()) for (let outfit of outfits) outfit.dispose();
    this._hotLooks.clear();
    super.dispose();
  }
  reset() {}
  selectHotLook(index) {
    let hotLook = this.hotLooks[index] ?? null;
    if (!(hotLook == null || hotLook.figure === "")) {
      this.controller.loadAvatarInEditor(hotLook.figure, hotLook.gender, this.controller.clubMemberLevel);
    }
  }
  get hotLooks() {
    return this._hotLooks.get(this.controller.gender) ?? [];
  }
  switchCategory(categoryId = "") {}
  getCategoryData(categoryId) {
    return null;
  }
  selectPart(categoryId, partIndex) {}
  init() {
    if (this._view == null) {
      this._view = new HotLooksView(this);
    }
    this._view.init();
    this._isInitialized = true;
  }
  requestHotLooks(avatarEditor) {
    let communication = avatarEditor.manager.communication;
    if (communication == null) return;
    this._hotLooksMessageEvent = new HotLooksMessageEvent(this.onHotLooksMessageEvent);
    communication.addHabboConnectionMessageEvent(this._hotLooksMessageEvent);
    let getHotLooksMessageComposer = new GetHotLooksMessageComposer(HotLooksModel.MAXIMUM_HOT_LOOKS);
    communication.connection?.send(getHotLooksMessageComposer);
    getHotLooksMessageComposer.dispose();
  }
  onHotLooksMessageEvent = __name((event) => {
    for (let outfits of this._hotLooks.values()) {
      for (let outfit of outfits) outfit.dispose();
      outfits.length = 0;
    }
    for (let hotLook of event.getParser().hotLooks) this.onHotLooksMessage(hotLook);
    this._view?.update();
  }, "onHotLooksMessageEvent");
  onHotLooksMessage(hotLooksMessageEvent) {
    let outfits = this._hotLooks.get(hotLooksMessageEvent.gender.toUpperCase());
    outfits?.push(new Outfit(this.controller, hotLooksMessageEvent.figureString, hotLooksMessageEvent.gender));
  }
};
