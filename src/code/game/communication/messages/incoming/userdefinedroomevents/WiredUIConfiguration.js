var WiredUIConfiguration = class WiredUIConfiguration {
  static {
    __name(this, "WiredUIConfiguration");
  }
  static NOTIFICATION = 0;
  static WARNING = 1;
  static CONFIRMATION = 2;
  static KEYBOARD = 3;
  static CUTSCENE = 5;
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
      case WiredUIConfiguration.CONFIRMATION:
      case WiredUIConfiguration.WARNING:
        this.body = wrapper.readString();
        this.primaryButtonLabel = wrapper.readString();
        this.showSecondaryButton =
          this.type === WiredUIConfiguration.CONFIRMATION ||
          (this.type === WiredUIConfiguration.WARNING && wrapper.readBoolean());
        if (this.showSecondaryButton) {
          this.secondaryButtonLabel = wrapper.readString();
        }
        break;
      case WiredUIConfiguration.KEYBOARD: {
        this.keys = [];
        let count = wrapper.readInteger();
        for (let i = 0; i < count; i++) this.keys.push(wrapper.readInteger());
        this.bindWasdToArrows = wrapper.readBoolean();
        this.repeatTriggerWhenPressed = wrapper.readBoolean();
        break;
      }
      case WiredUIConfiguration.CUTSCENE: {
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
      case WiredUIConfiguration.CONFIRMATION:
        message.push(this.body, this.primaryButtonLabel, this.secondaryButtonLabel);
        break;
      case WiredUIConfiguration.WARNING:
        message.push(this.body, this.primaryButtonLabel, this.showSecondaryButton);
        if (this.showSecondaryButton) {
          message.push(this.secondaryButtonLabel);
        }
        break;
      case WiredUIConfiguration.KEYBOARD:
        message.push(this.keys.length, ...this.keys, this.bindWasdToArrows, this.repeatTriggerWhenPressed);
        break;
      case WiredUIConfiguration.CUTSCENE:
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
      case WiredUIConfiguration.CONFIRMATION:
        return "confirmation";
      case WiredUIConfiguration.KEYBOARD:
        return "keyboard";
      case WiredUIConfiguration.CUTSCENE:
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
