function parseSnowStormMode(mode) {
  switch (mode) {
    case 0:
    case 1:
    case 2:
      return mode;
    default:
      throw new Error(`Unknown SnowStorm mode: ${String(mode)}`);
  }
}
__name(parseSnowStormMode, "parseSnowStormMode");
