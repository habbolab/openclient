var GiveFurniture = class extends AbstractModToolTab {
  static {
    __name(this, "GiveFurniture");
  }
  constructor(newModerationTool, window) {
    super(newModerationTool, window);
    this.plusButton.addEventListener(WindowMouseEvent.CLICK, this.onPlusButtonClick);
    this.minusButton.addEventListener(WindowMouseEvent.CLICK, this.onMinusButtonClick);
    this.donateFurniButton.addEventListener(WindowMouseEvent.CLICK, this.onDonateClick);
  }
  onOpen() {
    super.onOpen();
    this.usernameInput.text = this.tool.sessionDataManager.userName;
  }
  onDonateClick = __name(() => {
    this.tool.windowManager.alert(
      "${error.title}",
      "${moderation.give_furni.too_many_requests}",
      0,
      this.onAlertConfirm,
    );
  }, "onDonateClick");
  onAlertConfirm = __name((alert, event) => {
    alert.dispose();
    this.tool.setToolCompletion(4);
  }, "onAlertConfirm");
  onPlusButtonClick = __name(() => {
    if (this.amount < 100) {
      this.amount = this.amount + 1;
    }
  }, "onPlusButtonClick");
  onMinusButtonClick = __name(() => {
    if (this.amount > 1) {
      this.amount = this.amount - 1;
    }
  }, "onMinusButtonClick");
  get amount() {
    return Number.parseInt(this.amountFurniInput.text, 10) || 0;
  }
  set amount(value) {
    this.amountFurniInput.text = `${value}`;
  }
  get usernameInput() {
    return this.window.findChildByName("give_furni_username_input");
  }
  get amountFurniInput() {
    return this.window.findChildByName("amount_furni_input");
  }
  get plusButton() {
    return this.window.findChildByName("plus_btn_furni");
  }
  get minusButton() {
    return this.window.findChildByName("minus_btn_furni");
  }
  get donateFurniButton() {
    return this.window.findChildByName("add_furni_btn");
  }
};
