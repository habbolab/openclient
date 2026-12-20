var ReceiveLinkMessage = class extends DefaultTriggerConf {
  static {
    __name(this, "ReceiveLinkMessage");
  }
  get code() {
    return TriggerConfCodes.RECEIVE_LINK_MESSAGE;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = wiredStyle.softTextColor;
    wiredUIBuilder.addElements(
      presetManager.createSection(
        "${wiredfurni.params.general_box_info}",
        presetManager.createText("${wiredfurni.params.link.receive_message_info}", textParam),
      ),
    );
  }
  furniSelectionTitle(index) {
    return "wiredfurni.params.link.endpoints";
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
