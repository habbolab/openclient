var TLSError = class extends Error {
  constructor(message, errorId) {
    super(message);
    this.id = errorId;
    this.name = "TLSError";
  }
  static {
    __name(this, "TLSError");
  }
  static access_denied = 49;
  static bad_certificate = 42;
  static bad_record_mac = 20;
  static certificate_expired = 45;
  static certificate_revoked = 44;
  static certificate_unknown = 46;
  static close_notify = 0;
  static decode_error = 50;
  static decompression_failure = 30;
  static decrypt_error = 51;
  static decryption_failed = 21;
  static handshake_failure = 40;
  static illegal_parameter = 47;
  static insufficient_security = 71;
  static internal_error = 80;
  static no_renegotiation = 100;
  static protocol_version = 70;
  static record_overflow = 22;
  static unexpected_message = 10;
  static unknown_ca = 48;
  static unsupported_certificate = 43;
  static user_canceled = 90;
};
