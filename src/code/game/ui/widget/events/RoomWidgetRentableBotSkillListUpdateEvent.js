var RoomWidgetRentableBotSkillListUpdateEvent = class RoomWidgetRentableBotSkillListUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(botId, botSkillsWithCommands, bubbles = false, cancelable = false) {
    super(RoomWidgetRentableBotSkillListUpdateEvent.SKILL_LIST, bubbles, cancelable);
    this.botId = botId;
    this.botSkillsWithCommands = botSkillsWithCommands;
  }
  static {
    __name(this, "RoomWidgetRentableBotSkillListUpdateEvent");
  }
  static SKILL_LIST = "RWRBSLUE_SKILL_LIST";
};
