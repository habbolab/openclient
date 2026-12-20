function bigIntGcd(first, second) {
  let left = first < 0n ? -first : first;
  let right = second < 0n ? -second : second;
  for (; right !== 0n;) [left, right] = [right, left % right];
  return left;
}
__name(bigIntGcd, "bigIntGcd");
bigIntSetFunctionName(bigIntGcd, "bigIntGcd");
