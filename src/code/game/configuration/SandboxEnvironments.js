var SandboxEnvironments = class SandboxEnvironments {
  static {
    __name(this, "SandboxEnvironments");
  }
  static SANDBOX_ENVIRONMENT_IDS = ["s1", "s2", "d63", "dev", "local"];
  static isSandboxEnvironmentId(e) {
    return SandboxEnvironments.SANDBOX_ENVIRONMENT_IDS.includes(e);
  }
};
