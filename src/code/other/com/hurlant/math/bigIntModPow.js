function bigIntModPow(base, exponent, modulus) {
  if (modulus === 0n) return 0n;
  let result = 1n % modulus;
  let currentPower = ((base % modulus) + modulus) % modulus;
  let remainingExponent = exponent;
  for (; remainingExponent > 0n;) {
    if ((remainingExponent & 1n) !== 0n) {
      result = (result * currentPower) % modulus;
    }
    remainingExponent >>= 1n;
    currentPower = (currentPower * currentPower) % modulus;
  }
  return result;
}
__name(bigIntModPow, "bigIntModPow");
bigIntSetFunctionName(bigIntModPow, "bigIntModPow");
