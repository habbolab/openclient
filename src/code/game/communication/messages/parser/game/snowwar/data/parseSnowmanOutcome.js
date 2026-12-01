function parseSnowmanOutcome(i) {
  switch (i) {
    case 0:
    case 1:
    case 2:
    case 3:
      return i;
    default:
      throw new Error(`Unknown snowman outcome: ${String(i)}`);
  }
}
__name(parseSnowmanOutcome, "parseSnowmanOutcome");
