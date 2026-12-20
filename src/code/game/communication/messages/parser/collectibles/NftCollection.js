var NftCollection = class NftCollection {
  static {
    __name(this, "NftCollection");
  }
  static CLAIM_STATUS_AWAITING = 1;
  static CLAIM_STATUS_IDLE = 0;
  static COLLECTION_STATUS_COMPLETE = 1;
  static COLLECTION_STATUS_INCOMPLETE = 0;
  static COLLECTION_STATUS_REWARD_CLAIMED = 2;
  _items;
  _collectionId;
  _collectionName;
  _collectionScore;
  _collectionTotalScore;
  _collectionBoostScore;
  _bonusItem;
  _rewardItem;
  _releasedTime;
  _snapshotTime;
  _status;
  _bonusItemClaim;
  _rewardItemClaim;
  _collectedItemCount;
  _claimingBonusStatus = NftCollection.CLAIM_STATUS_IDLE;
  _claimingRewardStatus = NftCollection.CLAIM_STATUS_IDLE;
  constructor(wrapper) {
    let count = wrapper.readInteger();
    this._items = [];
    this._collectedItemCount = 0;
    for (let i = 0; i < count; i++) {
      let collectibleItem = new CollectibleItem(wrapper);
      this._items.push(collectibleItem);
      if (collectibleItem.amount > 0) {
        this._collectedItemCount += 1;
      }
    }
    this._collectionId = wrapper.readString();
    this._collectionName = wrapper.readString();
    this._collectionScore = wrapper.readInteger();
    this._collectionTotalScore = wrapper.readInteger();
    this._collectionBoostScore = wrapper.readInteger();
    let hasBonusItem = wrapper.readBoolean();
    this._bonusItem = hasBonusItem ? new CollectibleItem(wrapper) : null;
    let hasRewardItem = wrapper.readBoolean();
    this._rewardItem = hasRewardItem ? new CollectibleItem(wrapper) : null;
    this._releasedTime = wrapper.readLong();
    this._snapshotTime = wrapper.readLong();
    this._status = wrapper.readShort();
    this._bonusItemClaim = hasBonusItem ? new CollectibleItemClaim(wrapper) : null;
    this._rewardItemClaim = hasRewardItem ? new CollectibleItemClaim(wrapper) : null;
  }
  get items() {
    return this._items;
  }
  get collectionId() {
    return this._collectionId;
  }
  get collectionName() {
    return this._collectionName;
  }
  get collectionScore() {
    return this._collectionScore;
  }
  get collectionTotalScore() {
    return this._collectionTotalScore;
  }
  get collectionBoostScore() {
    return this._collectionBoostScore;
  }
  get bonusItem() {
    return this._bonusItem;
  }
  get rewardItem() {
    return this._rewardItem;
  }
  get releasedTime() {
    return this._releasedTime;
  }
  get snapshotTime() {
    return this._snapshotTime;
  }
  get status() {
    return this._status;
  }
  get bonusItemClaim() {
    return this._bonusItemClaim;
  }
  get rewardItemClaim() {
    return this._rewardItemClaim;
  }
  get collectedItemCount() {
    return this._collectedItemCount;
  }
  get totalItemCount() {
    return this._items.length;
  }
  get progressPercentage() {
    return (this.collectedItemCount * 100) / this.totalItemCount;
  }
  get claimingBonusStatus() {
    return this._claimingBonusStatus;
  }
  get claimingRewardStatus() {
    return this._claimingRewardStatus;
  }
  claimRewardAwaiting() {
    this._claimingRewardStatus = NftCollection.CLAIM_STATUS_AWAITING;
  }
  claimBonusAwaiting() {
    this._claimingBonusStatus = NftCollection.CLAIM_STATUS_AWAITING;
  }
  claimRewardFinished(success) {
    this._claimingRewardStatus = NftCollection.CLAIM_STATUS_IDLE;
    if (success && this.rewardItemClaim != null) {
      this.rewardItemClaim.claimedAmount += 1;
    }
  }
  claimBonusFinished(success) {
    this._claimingBonusStatus = NftCollection.CLAIM_STATUS_IDLE;
    if (success && this.bonusItemClaim != null) {
      this.bonusItemClaim.claimedAmount += 1;
    }
  }
  get hasRewardItem() {
    return this._rewardItem != null;
  }
  get hasBonusItem() {
    return this._bonusItem != null;
  }
  get rewardClaimed() {
    return (
      this.hasRewardItem &&
      this._rewardItemClaim != null &&
      ((this._rewardItemClaim.claimedAmount > 0 &&
        this._rewardItemClaim.claimedAmount >= this._rewardItemClaim.claimLimit) ||
        this._claimingRewardStatus === NftCollection.CLAIM_STATUS_AWAITING)
    );
  }
  get bonusClaimed() {
    return (
      this.hasBonusItem &&
      this._bonusItemClaim != null &&
      ((this._bonusItemClaim.claimedAmount > 0 &&
        this._bonusItemClaim.claimedAmount >= this._bonusItemClaim.claimLimit) ||
        this._claimingBonusStatus !== NftCollection.CLAIM_STATUS_IDLE)
    );
  }
  get canClaimReward() {
    return (
      this.hasRewardItem &&
      this._rewardItemClaim != null &&
      this._rewardItemClaim.status === CollectibleItemClaim.STATUS_CLAIMABLE &&
      !this.rewardClaimed &&
      this._rewardItemClaim.claimedAmount < this._rewardItemClaim.claimLimit &&
      this._claimingRewardStatus === NftCollection.CLAIM_STATUS_IDLE
    );
  }
  get canClaimBonus() {
    return (
      this.hasBonusItem &&
      this._bonusItemClaim != null &&
      this._bonusItemClaim.status === CollectibleItemClaim.STATUS_CLAIMABLE &&
      !this.bonusClaimed &&
      this._bonusItemClaim.claimedAmount < this._bonusItemClaim.claimLimit &&
      this._claimingBonusStatus === NftCollection.CLAIM_STATUS_IDLE
    );
  }
  isBonusSnapshotPassed() {
    return this._snapshotTime < new Date().getTime();
  }
};
