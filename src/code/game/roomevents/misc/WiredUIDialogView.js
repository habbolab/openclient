var WiredUIDialogView = class extends WiredUIDialogBaseView {
  constructor(t, r) {
    super(t.roomEvents);
    this._controller = t;
    this._furniId = r;
  }
  static {
    __name(this, "WiredUIDialogView");
  }
  _r0e7b04ec51806e = false;
  _r797845b6f7611b = 0;
  _data;
  get data() {
    return this._data;
  }
  initialize() {
    if (!this.initialized) {
      super.initialize();
      this.window.procedure = (t, r) => {
        if (!(t instanceof WindowEvent) || t.type !== WindowMouseEvent.CLICK) return;
        let a = r;
        if (a.tags.includes("close")) {
          this._controller._r21bab0cf2d25ba(this._furniId);
        } else {
          if (a.name === "primary_button" || a.name === "single_button") {
            this._controller._r0b6872c186fa7a(this._furniId, "primary");
          } else {
            if (a.name === "secondary_button") {
              this._controller._r0b6872c186fa7a(this._furniId, "secondary");
            }
          }
        }
      };
    }
  }
  show(t) {
    this._data = t;
    this._r797845b6f7611b = 0;
    this.render(t);
    this._r0e7b04ec51806e = false;
    this.window.center();
    this.window.visible = true;
    this.window.activate();
  }
  _r3e23d925cd6b52() {
    return !this.window?.visible || this._r0e7b04ec51806e ? false : ((this._r0e7b04ec51806e = true), true);
  }
  hide() {
    this._r0e7b04ec51806e = false;
    this._r797845b6f7611b = 0;
    if (this.window) {
      this.window.visible = false;
    }
  }
  _r2f6d5f4740ea8a(t, r) {
    return this._r3e23d925cd6b52() ? ((this._r797845b6f7611b = t), true) : false;
  }
  _r1cc67b248d60eb(t, r, a, s) {
    if (this._r797845b6f7611b === t) {
      this._r797845b6f7611b = 0;
      this._r0e7b04ec51806e = false;
    }
  }
};
