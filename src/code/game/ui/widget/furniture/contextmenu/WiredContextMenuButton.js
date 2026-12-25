var WiredContextMenuButton = class WiredContextMenuButton {
  static {
    __name(this, "WiredContextMenuButton");
  }
  static POOL = [];
  window;
  _button;
  _label;
  _callback = null;
  _id = 0;
  _enabled = false;
  labelContentWidth = 0;
  constructor(template) {
    this.window = template.clone();
    this._button = this.window.findChildByName("button");
    this._label = this.window.findChildByName("label");
    this._button.addEventListener(WindowMouseEvent.CLICK, () => {
      if (this._enabled) {
        this._callback?.(this._id);
      }
    });
    this._button.addEventListener(WindowMouseEvent.OVER, () => {
      if (this._enabled) {
        this._button.color = 4282950861;
      }
    });
    this._button.addEventListener(WindowMouseEvent.OUT, () => {
      this._button.color = 4281286990;
    });
  }
  static acquireFromPool(template) {
    return this.POOL.pop() ?? new WiredContextMenuButton(template);
  }
  initialize(id, text, enabled, callback) {
    this._id = id;
    this._enabled = enabled;
    this._callback = callback;
    this._label.autoSize = TextFieldAutoSize.NONE;
    this._label.wordWrap = false;
    this._label.text = text;
    this.labelContentWidth = Math.ceil(this._label.textWidth) + 14;
    this._label.wordWrap = true;
    this._label.autoSize = TextFieldAutoSize.CENTER;
    this._label.text = text;
    this._label.textColor = enabled ? 16777215 : 9150640;
    this.resizeToWidth(this.window.width);
    this._button.color = 4281286990;
    WindowUtils.disableSection(this._button, !enabled, 1);
    this.window.visible = true;
  }
  resizeToWidth(width) {
    this.window.width = width;
    this._button.width = width + 6;
    this._label.width = width - 10;
    this._label.x = 8;
    this.window.height = Math.max(26, this._label.height + 10) + 1;
    this._button.height = this.window.height + 9;
  }
  recycle() {
    this.window.parent = null;
    this.window.visible = false;
    this._callback = null;
    this._id = 0;
    this._enabled = false;
    this.labelContentWidth = 0;
    WiredContextMenuButton.POOL.push(this);
  }
};
