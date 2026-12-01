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
  constructor(e) {
    this.currentHcStreak = e.readInteger();
    this.firstSubscriptionDate = e.readString();
    this.kickbackPercentage = e.readDouble();
    this.totalCreditsMissed = e.readInteger();
    this.totalCreditsRewarded = e.readInteger();
    this.totalCreditsSpent = e.readInteger();
    this.creditRewardForStreakBonus = e.readInteger();
    this.creditRewardForMonthlySpent = e.readInteger();
    this.timeUntilPayday = e.readInteger();
  }
};
