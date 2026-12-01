var GuideSessionStateEnum = class {
  static {
    __name(this, "GuideSessionStateEnum");
  }
  static CLOSED = "";
  static ERROR = "error_window";
  static REJECTED = "rejected_window";
  static USER_CREATE = "user_create";
  static USER_PENDING = "user_pending";
  static USER_ONGOING = "user_ongoing";
  static USER_FEEDBACK = "user_feedback";
  static USER_THANKS = "user_thanks";
  static USER_GUIDE_DISCONNECTED = "user_guide_disconnected";
  static GUIDE_TOOL = "guide_tool";
  static GUIDE_ACCEPT = "guide_accept";
  static GUIDE_ONGOING = "guide_ongoing";
  static GUIDE_CLOSED = "guide_closed";
  static GUARDIAN_CHAT_REVIEW_ACCEPT = "guardian_chat_review_accept";
  static GUARDIAN_CHAT_REVIEW_WAIT_FOR_VOTERS = "guardian_chat_review_wait_for_voters";
  static GUARDIAN_CHAT_REVIEW_VOTE = "guardian_chat_review_vote";
  static GUARDIAN_CHAT_REVIEW_WAIT_FOR_RESULTS = "guardian_chat_review_wait_for_results";
  static GUARDIAN_CHAT_REVIEW_RESULTS = "guardian_chat_review_results";
};
