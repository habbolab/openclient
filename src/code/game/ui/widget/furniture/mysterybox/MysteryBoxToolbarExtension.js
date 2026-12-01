var MysteryBoxToolbarExtension = class MysteryBoxToolbarExtension {
  constructor(e) {
    this._handler = e;
  }
  static {
    __name(this, "MysteryBoxToolbarExtension");
  }
  static MINIMISED_CONFIG_KEY = "mystery_box_toolbar_extension_minimised";
  static KEY_COLORS = new Map([
    ["purple", 9452386],
    ["blue", 3891856],
    ["green", 6459451],
    ["yellow", 10658089],
    ["lilac", 6897548],
    ["orange", 10841125],
    ["turquoise", 2661026],
    ["red", 10104881],
  ]);
  _disposed = false;
  _window = null;
  get disposed() {
    return this._disposed;
  }
  createWindow() {
    let e = this._handler?.widget;
    let t = this._handler?.container;
    if (e?.assets == null || t?.windowManager == null || t.toolbar?.extensionView == null || t.config == null) return;
    let r = e.assets.getAssetByName("mystery_box_toolbar_extension")?.content;
    if (r == null || ((this._window = t.windowManager.buildFromXML(r)), this._window == null)) return;
    let a = this._window.findChildByName("faq_link");
    if (a != null) {
      a.visible = t.config.getProperty("mysterybox.faq.url") !== "";
    }
    this._window.procedure = this.windowProcedure;
    t.toolbar.extensionView.attachExtension(ToolbarDisplayExtensionIds.MYSTERY_BOX, this._window);
    let s = t.sessionDataManager;
    s?.events?.addEventListener?.(MysteryBoxKeysUpdateEvent.MYSTERY_BOX_KEYS_UPDATE, this.onKeysUpdated);
    this.setMinimised(this.minimised);
    this.setKeyColors(s?.mysteryBoxColor ?? "", s?.mysteryKeyColor ?? "");
  }
  dispose() {
    if (this._disposed) return;
    if (this._window != null) {
      this._window.dispose();
      this._window = null;
    }
    let e = this._handler?.container;
    if (e != null) {
      e.toolbar?.extensionView?.detachExtension(ToolbarDisplayExtensionIds.MYSTERY_BOX);
      e.sessionDataManager?.events?.removeEventListener?.(
        MysteryBoxKeysUpdateEvent.MYSTERY_BOX_KEYS_UPDATE,
        this.onKeysUpdated,
      );
    }
    this._handler = null;
    this._disposed = true;
  }
  windowProcedure = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (e.target?.name) {
        case "minimize_region":
          this.setMinimised(true);
          break;
        case "maximize_region":
          this.setMinimised(false);
          break;
        case "faq_link":
          HabboWebTools.openWebPage(
            this._handler?.container?.config?.getProperty("mysterybox.faq.url") ?? "",
            "habboMain",
          );
          break;
      }
  }, "windowProcedure");
  setKeyColors(e, t) {
    if (this._window == null) return;
    let r = e !== "";
    this._window.findChildByName("box_colour").visible = r;
    this._window.findChildByName("box_overlay").visible = r;
    this._window.findChildByName("small_box").visible = r && this.minimised;
    this._window.findChildByName("box_region").toolTipCaption = r
      ? `\${mysterybox.tracker.box.${e.toLowerCase()}}`
      : "";
    if (r) {
      let s = MysteryBoxToolbarExtension.KEY_COLORS.get(e.toLowerCase()) ?? 0;
      this._window.findChildByName("box_colour").color = s;
      this._window.findChildByName("small_box").color = s;
    }
    let a = t !== "";
    this._window.findChildByName("key_colour").visible = a;
    this._window.findChildByName("key_overlay").visible = a;
    this._window.findChildByName("small_key").visible = a && this.minimised;
    this._window.findChildByName("key_region").toolTipCaption = a
      ? `\${mysterybox.tracker.key.${t.toLowerCase()}}`
      : "";
    if (a) {
      let s = MysteryBoxToolbarExtension.KEY_COLORS.get(t.toLowerCase()) ?? 0;
      this._window.findChildByName("key_colour").color = s;
      this._window.findChildByName("small_key").color = s;
    }
  }
  onKeysUpdated = __name((e) => {
    this.setKeyColors(e.boxColor, e.keyColor);
  }, "onKeysUpdated");
  get minimised() {
    return this._handler?.container?.config?.getBoolean(MysteryBoxToolbarExtension.MINIMISED_CONFIG_KEY) ?? false;
  }
  setMinimised(e) {
    let t = this._handler?.container;
    if (!(t == null || this._window == null)) {
      if (e) {
        this._window.findChildByName("minimize_region").visible = false;
        this._window.findChildByName("maximize_region").visible = true;
        this._window.findChildByName("small_box").visible =
          this._window.findChildByName("box_colour")?.visible ?? false;
        this._window.findChildByName("small_key").visible =
          this._window.findChildByName("key_colour")?.visible ?? false;
        this._window.height = 25;
      } else {
        this._window.findChildByName("minimize_region").visible = true;
        this._window.findChildByName("maximize_region").visible = false;
        this._window.findChildByName("small_box").visible = false;
        this._window.findChildByName("small_key").visible = false;
        this._window.height = 137;
      }
      t.config?.setProperty(MysteryBoxToolbarExtension.MINIMISED_CONFIG_KEY, String(e));
    }
  }
};
