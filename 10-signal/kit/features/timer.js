/* The focus timer. It counts to a moment, not in steps, so it stays right
   when the computer sleeps. */
"use strict";
Kit.features.timer = ({
  minutes = 25, now = Date.now, every = setInterval, stop = clearInterval,
} = {}) => {
  const changed = Kit.changes();
  let seconds = minutes * 60;
  let until = 0;
  let clock;

  function pause() {
    stop(clock);
    until = 0;
    changed();
  }
  function tick() {
    seconds = Math.max(0, Math.ceil((until - now()) / 1000));
    if (seconds) changed();
    else pause();
  }
  function reset() {
    seconds = minutes * 60;
    pause();
  }
  return {
    changed,
    pause,
    reset,
    get minutes() { return minutes; },
    get seconds() { return seconds; },
    get running() { return !!until; },
    /* How much is left, from 1 to 0. */
    get left() { return seconds / (minutes * 60); },
    start() {
      stop(clock);
      if (!seconds) seconds = minutes * 60;
      until = now() + seconds * 1000;
      clock = every(tick, 1000);
      changed();
    },
    /* Another length, from 1 to 60 minutes. It starts over. */
    last(wanted) {
      minutes = Math.min(60, Math.max(1, Math.round(+wanted) || 1));
      reset();
      return minutes;
    },
  };
};
