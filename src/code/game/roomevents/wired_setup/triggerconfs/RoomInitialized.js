var RoomInitialized = class extends DefaultTriggerConf {
  static {
    __name(this, "RoomInitialized");
  }
  get code() {
    return TriggerConfCodes.INITIALIZATION;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    r.addElements(e.createUsageInfoSection("${wiredfurni.params.room_initialized.usage_info}"));
  }
  get widthModifier() {
    return 1.5;
  }
};
