var ScrKickbackData = class {
  static {
    __name(this, "ScrKickbackData");
  }
  currentHcStreak;
  firstSubscriptionDate;
  kickbackPercentage;
  totalCreditsMissed;
  totalCreditsRewarded;
  totalCreditsSpent;
  creditRewardForStreakBonus;
  creditRewardForMonthlySpent;
  timeUntilPayday;
  constructor(wrapper) {
    this.currentHcStreak = wrapper.readInteger();
    this.firstSubscriptionDate = wrapper.readString();
    this.kickbackPercentage = wrapper.readDouble();
    this.totalCreditsMissed = wrapper.readInteger();
    this.totalCreditsRewarded = wrapper.readInteger();
    this.totalCreditsSpent = wrapper.readInteger();
    this.creditRewardForStreakBonus = wrapper.readInteger();
    this.creditRewardForMonthlySpent = wrapper.readInteger();
    this.timeUntilPayday = wrapper.readInteger();
  }
};
