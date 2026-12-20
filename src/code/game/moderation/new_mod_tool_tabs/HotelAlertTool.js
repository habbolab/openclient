var HotelAlertTool = class extends AbstractModToolTab {
  static {
    __name(this, "HotelAlertTool");
  }
  constructor(newModerationTool, window) {
    super(newModerationTool, window);
    this.sendHotelAlertButton.addEventListener(WindowMouseEvent.CLICK, this.onSendClicked);
  }
  onSendClicked = __name(() => {
    this.tool.windowManager.simpleAlert(
      "${notifications.broadcast.title}",
      "",
      this.hotelAlertInput.text,
      "",
      "",
      null,
      AlertIllustrationEnum.FRANK_NEUTRAL,
    );
    this.hotelAlertInput.text = "";
    this.tool.setToolCompletion(1);
  }, "onSendClicked");
  get hotelAlertInput() {
    return this.window.findChildByName("hotel_alert_input");
  }
  get sendHotelAlertButton() {
    return this.window.findChildByName("send_hotel_alert_btn");
  }
};
