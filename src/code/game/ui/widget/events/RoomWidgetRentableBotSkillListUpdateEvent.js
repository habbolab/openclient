var RoomWidgetRentableBotSkillListUpdateEvent = class RoomWidgetRentableBotSkillListUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(botId, botSkillsWithCommands, a = false, s = false) {
    super(RoomWidgetRentableBotSkillListUpdateEvent.SKILL_LIST, a, s);
    this.botId = botId;
    this.botSkillsWithCommands = botSkillsWithCommands;
  }
  static {
    __name(this, "RoomWidgetRentableBotSkillListUpdateEvent");
  }
  static SKILL_LIST = "RWRBSLUE_SKILL_LIST";
};
