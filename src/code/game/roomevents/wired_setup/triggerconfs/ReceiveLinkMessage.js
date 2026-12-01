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
  buildInputs(e, t, r) {
    let a = new TextParam(TextParam.MODE_MULTILINE);
    a.textColor = t.softTextColor;
    r.addElements(
      e.createSection(
        "${wiredfurni.params.general_box_info}",
        e.createText("${wiredfurni.params.link.receive_message_info}", a),
      ),
    );
  }
  furniSelectionTitle(e) {
    return "wiredfurni.params.link.endpoints";
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
