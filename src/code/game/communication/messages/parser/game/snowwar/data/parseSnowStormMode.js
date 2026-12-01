function parseSnowStormMode(i) {
  switch (i) {
    case 0:
    case 1:
    case 2:
      return i;
    default:
      throw new Error(`Unknown SnowStorm mode: ${String(i)}`);
  }
}
__name(parseSnowStormMode, "parseSnowStormMode");
