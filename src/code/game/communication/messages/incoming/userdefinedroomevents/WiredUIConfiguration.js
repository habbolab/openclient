var WiredUIConfiguration = class WiredUIConfiguration {
  static {
    __name(this, "WiredUIConfiguration");
  }
  static NOTIFICATION = 0;
  static WARNING = 1;
  static _r78cb04ab0b45d7 = 2;
  static _r83a50c55337c8a = 3;
  static _r8df93306724445 = 5;
  furniId = 0;
  type = 0;
  uniqueGroupOverrideId = "";
  title = "";
  body = "";
  primaryButtonLabel = "";
  secondaryButtonLabel = "";
  showSecondaryButton = false;
  keys = [37, 38, 39, 40, 32];
  bindWasdToArrows = true;
  repeatTriggerWhenPressed = true;
  uiId = "";
  options = [];
  readFrom(e) {
    switch (
      ((this.furniId = e.readInteger()),
      (this.type = e.readShort()),
      (this.uniqueGroupOverrideId = e.readString()),
      (this.title = e.readString()),
      (this.secondaryButtonLabel = ""),
      (this.showSecondaryButton = false),
      this.type)
    ) {
      case WiredUIConfiguration.NOTIFICATION:
      case WiredUIConfiguration._r78cb04ab0b45d7:
      case WiredUIConfiguration.WARNING:
        this.body = e.readString();
        this.primaryButtonLabel = e.readString();
        this.showSecondaryButton =
          this.type === WiredUIConfiguration._r78cb04ab0b45d7 ||
          (this.type === WiredUIConfiguration.WARNING && e.readBoolean());
        if (this.showSecondaryButton) {
          this.secondaryButtonLabel = e.readString();
        }
        break;
      case WiredUIConfiguration._r83a50c55337c8a: {
        this.keys = [];
        let t = e.readInteger();
        for (let r = 0; r < t; r++) this.keys.push(e.readInteger());
        this.bindWasdToArrows = e.readBoolean();
        this.repeatTriggerWhenPressed = e.readBoolean();
        break;
      }
      case WiredUIConfiguration._r8df93306724445: {
        this.uiId = e.readString();
        this.options = [];
        let t = e.readInteger();
        for (let r = 0; r < t; r++) this.options.push(new WiredUIOption(e.readString(), e.readString()));
        break;
      }
    }
  }
  getMessageArray() {
    let e = [this.furniId, new Short(this.type), this.uniqueGroupOverrideId, this.title];
    switch (this.type) {
      case WiredUIConfiguration.NOTIFICATION:
        e.push(this.body, this.primaryButtonLabel);
        break;
      case WiredUIConfiguration._r78cb04ab0b45d7:
        e.push(this.body, this.primaryButtonLabel, this.secondaryButtonLabel);
        break;
      case WiredUIConfiguration.WARNING:
        e.push(this.body, this.primaryButtonLabel, this.showSecondaryButton);
        if (this.showSecondaryButton) {
          e.push(this.secondaryButtonLabel);
        }
        break;
      case WiredUIConfiguration._r83a50c55337c8a:
        e.push(this.keys.length, ...this.keys, this.bindWasdToArrows, this.repeatTriggerWhenPressed);
        break;
      case WiredUIConfiguration._r8df93306724445:
        e.push(this.uiId, this.options.length);
        for (let t of this.options) e.push(t.id, t.text);
        break;
    }
    return e;
  }
  get inputPrefix() {
    switch (this.type) {
      case WiredUIConfiguration.NOTIFICATION:
        return "notification";
      case WiredUIConfiguration.WARNING:
        return "warning";
      case WiredUIConfiguration._r78cb04ab0b45d7:
        return "confirmation";
      case WiredUIConfiguration._r83a50c55337c8a:
        return "keyboard";
      case WiredUIConfiguration._r8df93306724445:
        return "cutscene." + this.uiId;
      default:
        return "";
    }
  }
  optionInputName(e) {
    return this.options[e].id || String(e + 1);
  }
  clone() {
    let e = Object.assign(new WiredUIConfiguration(), this);
    e.keys = this.keys.slice();
    e.options = this.options.map((t) => t.clone());
    return e;
  }
};
