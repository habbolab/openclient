function bigIntExtendedGcd(first, second) {
  let oldRemainder = first;
  let remainder = second;
  let oldCoefficient = 1n;
  let coefficient = 0n;
  for (; remainder !== 0n;) {
    let quotient = oldRemainder / remainder;
    [oldRemainder, remainder] = [remainder, oldRemainder - quotient * remainder];
    [oldCoefficient, coefficient] = [coefficient, oldCoefficient - quotient * coefficient];
  }
  return { gcd: oldRemainder, x: oldCoefficient };
}
__name(bigIntExtendedGcd, "bigIntExtendedGcd");
__name(bigIntExtendedGcd, "bigIntExtendedGcd");
