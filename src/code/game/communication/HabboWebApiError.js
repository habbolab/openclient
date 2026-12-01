var HabboWebApiError = class {
  static {
    __name(this, "HabboWebApiError");
  }
  static ACCOUNT_ISSUE = "account_issue";
  static INVALID_CAPTCHA = "invalid-captcha";
  static LOGIN_ACCESS_TOKEN_REQUIRED = "pocket.auth.access_token_required";
  static LOGIN_USER_BANNED = "login.user_banned";
  static LOGIN_BLOCKED = "login.blocked";
  static LOGIN_FACEBOOK_DISABLED = "pocket.auth.facebook_disabled";
  static LOGIN_FACEBOOK_NOT_CONNECTED = "pocket.auth.facebook_not_connected";
  static LOGIN_FAILED = "pocket.auth.login_failed";
  static LOGIN_NO_AVATARS = "pocket.auth.no_avatars";
  static LOGIN_PASSWORD_REQUIRED = "pocket.auth.password_required";
  static UNAUTHORIZED_STAFF_LOGIN = "unauthorized-staff-login";
  static LOGIN_VALID_EMAIL_REQUIRED = "pocket.auth.valid_email_required";
  static REGISTRATION_AGE_LIMIT = "registration.age_limit";
  static REGISTRATION_BIRTHDAY_FORMAT = "registration.birthdate_format";
  static REGISTRATION_CAPTCHA_EMPTY = "registration.captcha_is_empty";
  static REGISTRATION_CAPTCHA_INVALID = "registration.invalid_captcha";
  static REGISTRATION_DISABLED = "registration.error.registration_disabled";
  static REGISTRATION_EMAIL = "registration_email";
  static REGISTRATION_EMAIL_IN_USE = "registration_email_in_use";
  static REGISTRATION_EMAIL_UNAUTHORIZED = "registration_email_unauthorized";
  static REGISTRATION_ERROR_AGE_BAN = "registration.error.age_ban";
  static REGISTRATION_ERROR_IDENTITY_CREATION_FAILED = "registration.error.identity_creation_failed";
  static REGISTRATION_ERROR_SPAM = "registration_error.spam";
  static REGISTRATION_INVALID_BIRTHDAY = "registration.invalid_birthdate";
  static REGISTRATION_INVALID_EMAIL = "registration.invalid_email";
  static REGISTRATION_INVALID_PASSWORD = "registration.invalid_password";
  static REGISTRATION_PARENT_EMAIL = "registration_parent_email";
  static REGISTRATION_PASSWORD = "registration_password";
};
