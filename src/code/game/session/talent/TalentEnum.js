var TalentEnum = class TalentEnum {
  static {
    __name(this, "TalentEnum");
  }
  static CITIZENSHIP = "citizenship";
  static HELPER = "helper";
  static get asArray() {
    return [TalentEnum.CITIZENSHIP, TalentEnum.HELPER];
  }
};
