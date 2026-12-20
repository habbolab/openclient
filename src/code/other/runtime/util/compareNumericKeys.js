function compareNumericKeys(keyA, keyB) {
  let numberA = Number(keyA);
  let numberB = Number(keyB);
  let isNumericA = Number.isFinite(numberA) && `${numberA}` === keyA;
  let isNumericB = Number.isFinite(numberB) && `${numberB}` === keyB;
  return isNumericA && isNumericB ? numberA - numberB : keyA.localeCompare(keyB);
}
__name(compareNumericKeys, "compareNumericKeys");
