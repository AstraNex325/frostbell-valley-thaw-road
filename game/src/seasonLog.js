// seasonLog: the written record of the thaw — every bell warning, ford crossing,
// drying stop, repair and grade, timestamped in game hours. Shown on the grade
// screen and the season-end screen, so a run reads back as a story of choices.

export class SeasonLog {
  constructor() { this.entries = []; }
  add(hour, text) {
    this.entries.push({ hour, text });
    if (this.entries.length > 60) this.entries.shift();
  }
  recent(n = 6) { return this.entries.slice(-n); }
  format(entry) { return `h${entry.hour.toFixed(1).padStart(4, '0')}  ${entry.text}`; }
}
