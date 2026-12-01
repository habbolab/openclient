var RoomWidgetRentableBotSkillListUpdateEvent = class RoomWidgetRentableBotSkillListUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(t, r, a = false, s = false) {
    super(RoomWidgetRentableBotSkillListUpdateEvent.SKILL_LIST, a, s);
    this.botId = t;
    this.botSkillsWithCommands = r;
  }
  static {
    __name(this, "RoomWidgetRentableBotSkillListUpdateEvent");
  }
  static SKILL_LIST = "RWRBSLUE_SKILL_LIST";
};
