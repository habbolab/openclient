var InfoStandTimeFormatter = class {
  static {
    __name(this, "DateStringParser");
  }
  static formatSeconds(seconds) {
    let totalSeconds = Math.floor(seconds);
    let hours = Math.floor(totalSeconds / 3600);
    let hourSeconds = hours * 3600;
    let minutes = Math.floor((totalSeconds - hourSeconds) / 60);
    let remainingSeconds = totalSeconds - hourSeconds - minutes * 60;
    let hoursText = `${hours}:`;
    let minutesText = `${minutes < 10 ? "0" : ""}${minutes}:`;
    let secondsText = `${remainingSeconds < 10 ? "0" : ""}${remainingSeconds}`;
    return `${hoursText}${minutesText}${secondsText}`;
  }
};
