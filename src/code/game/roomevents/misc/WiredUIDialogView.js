var WiredUIDialogView = class extends WiredUIDialogBaseView {
  constructor(controller, furniId) {
    super(controller.roomEvents);
    this._controller = controller;
    this._furniId = furniId;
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
      this.window.procedure = (event, clickedWindow) => {
        if (!(event instanceof WindowEvent) || event.type !== WindowMouseEvent.CLICK) return;
        let target = clickedWindow;
        if (target.tags.includes("close")) {
          this._controller._r21bab0cf2d25ba(this._furniId);
        } else {
          if (target.name === "primary_button" || target.name === "single_button") {
            this._controller._r0b6872c186fa7a(this._furniId, "primary");
          } else {
            if (target.name === "secondary_button") {
              this._controller._r0b6872c186fa7a(this._furniId, "secondary");
            }
          }
        }
      };
    }
  }
  show(data) {
    this._data = data;
    this._r797845b6f7611b = 0;
    this.render(data);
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
  _r2f6d5f4740ea8a(r797845b6f7611b, input) {
    return this._r3e23d925cd6b52() ? ((this._r797845b6f7611b = r797845b6f7611b), true) : false;
  }
  _r1cc67b248d60eb(requestId, input, accepted, value) {
    if (this._r797845b6f7611b === requestId) {
      this._r797845b6f7611b = 0;
      this._r0e7b04ec51806e = false;
    }
  }
};
