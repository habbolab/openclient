function formatCurrentTimeStamp() {
  let date = new Date();
  let hours = date.getHours();
  let minutes = date.getMinutes();
  let seconds = date.getSeconds();
  let timeStamp = hours < 10 ? `0${hours}` : hours.toString();
  timeStamp += `:${minutes < 10 ? `0${minutes}` : minutes.toString()}`;
  timeStamp += `:${seconds < 10 ? `0${seconds}` : seconds.toString()}`;
  return timeStamp;
}
__name(formatCurrentTimeStamp, "formatCurrentTimeStamp");
