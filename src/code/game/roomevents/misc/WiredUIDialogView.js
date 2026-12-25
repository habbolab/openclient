var WiredUIDialogView = class extends WiredUIDialogBaseView {
  constructor(controller, furniId) {
    super(controller.roomEvents);
    this._controller = controller;
    this._furniId = furniId;
  }
  static {
    __name(this, "WiredUIDialogView");
  }
  isClosing = false;
  _pendingRequestId = 0;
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
          this._controller.closeLabelView(this._furniId);
        } else {
          if (target.name === "primary_button" || target.name === "single_button") {
            this._controller.submitInput(this._furniId, "primary");
          } else {
            if (target.name === "secondary_button") {
              this._controller.submitInput(this._furniId, "secondary");
            }
          }
        }
      };
    }
  }
  show(data) {
    this._data = data;
    this._pendingRequestId = 0;
    this.render(data);
    this.isClosing = false;
    this.window.center();
    this.window.visible = true;
    this.window.activate();
  }
  tryLockInput() {
    return !this.window?.visible || this.isClosing ? false : ((this.isClosing = true), true);
  }
  hide() {
    this.isClosing = false;
    this._pendingRequestId = 0;
    if (this.window) {
      this.window.visible = false;
    }
  }
  tryBeginRequest(pendingRequestId, input) {
    return this.tryLockInput() ? ((this._pendingRequestId = pendingRequestId), true) : false;
  }
  onInputResult(requestId, input, accepted, value) {
    if (this._pendingRequestId === requestId) {
      this._pendingRequestId = 0;
      this.isClosing = false;
    }
  }
};
