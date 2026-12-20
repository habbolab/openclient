function parseSnowmanOutcome(outcome) {
  switch (outcome) {
    case 0:
    case 1:
    case 2:
    case 3:
      return outcome;
    default:
      throw new Error(`Unknown snowman outcome: ${String(outcome)}`);
  }
}
__name(parseSnowmanOutcome, "parseSnowmanOutcome");
