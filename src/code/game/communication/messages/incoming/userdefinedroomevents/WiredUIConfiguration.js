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
  readFrom(wrapper) {
    switch (
      ((this.furniId = wrapper.readInteger()),
      (this.type = wrapper.readShort()),
      (this.uniqueGroupOverrideId = wrapper.readString()),
      (this.title = wrapper.readString()),
      (this.secondaryButtonLabel = ""),
      (this.showSecondaryButton = false),
      this.type)
    ) {
      case WiredUIConfiguration.NOTIFICATION:
      case WiredUIConfiguration._r78cb04ab0b45d7:
      case WiredUIConfiguration.WARNING:
        this.body = wrapper.readString();
        this.primaryButtonLabel = wrapper.readString();
        this.showSecondaryButton =
          this.type === WiredUIConfiguration._r78cb04ab0b45d7 ||
          (this.type === WiredUIConfiguration.WARNING && wrapper.readBoolean());
        if (this.showSecondaryButton) {
          this.secondaryButtonLabel = wrapper.readString();
        }
        break;
      case WiredUIConfiguration._r83a50c55337c8a: {
        this.keys = [];
        let count = wrapper.readInteger();
        for (let i = 0; i < count; i++) this.keys.push(wrapper.readInteger());
        this.bindWasdToArrows = wrapper.readBoolean();
        this.repeatTriggerWhenPressed = wrapper.readBoolean();
        break;
      }
      case WiredUIConfiguration._r8df93306724445: {
        this.uiId = wrapper.readString();
        this.options = [];
        let count = wrapper.readInteger();
        for (let i = 0; i < count; i++)
          this.options.push(new WiredUIOption(wrapper.readString(), wrapper.readString()));
        break;
      }
    }
  }
  getMessageArray() {
    let message = [this.furniId, new Short(this.type), this.uniqueGroupOverrideId, this.title];
    switch (this.type) {
      case WiredUIConfiguration.NOTIFICATION:
        message.push(this.body, this.primaryButtonLabel);
        break;
      case WiredUIConfiguration._r78cb04ab0b45d7:
        message.push(this.body, this.primaryButtonLabel, this.secondaryButtonLabel);
        break;
      case WiredUIConfiguration.WARNING:
        message.push(this.body, this.primaryButtonLabel, this.showSecondaryButton);
        if (this.showSecondaryButton) {
          message.push(this.secondaryButtonLabel);
        }
        break;
      case WiredUIConfiguration._r83a50c55337c8a:
        message.push(this.keys.length, ...this.keys, this.bindWasdToArrows, this.repeatTriggerWhenPressed);
        break;
      case WiredUIConfiguration._r8df93306724445:
        message.push(this.uiId, this.options.length);
        for (let option of this.options) message.push(option.id, option.text);
        break;
    }
    return message;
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
  optionInputName(index) {
    return this.options[index].id || String(index + 1);
  }
  clone() {
    let copy = Object.assign(new WiredUIConfiguration(), this);
    copy.keys = this.keys.slice();
    copy.options = this.options.map((option) => option.clone());
    return copy;
  }
};
