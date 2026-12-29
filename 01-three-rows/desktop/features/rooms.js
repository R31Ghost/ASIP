/* The rooms in Slack and what is said there. Someone says thanks once. */
"use strict";
Desk.features.rooms = ({ changed, time, set = setTimeout }) => {
  let rooms;
  const thanked = new Set();
  function reset() {
    thanked.clear();
    rooms = {
      "sky-harbor": [
        ["Mika", "09:41", "Is the bridge fix going in today? QA wants to " +
          "run the guard path again."],
        ["Tom", "09:44", "It’s waiting on the review summary."],
      ],
      builds: [["Build bot", "08:12", "HarborBridge passed in 14 minutes."]],
      "art-review": [
        ["Ines", "Yesterday", "New crane textures are up for review."],
      ],
      random: [["Tom", "Monday", "Who left the good beans in the kitchen?"]],
    };
  }
  reset();
  return {
    reset,
    all: () => rooms,
    /* What Claude posts after you allowed it. */
    posted: () =>
      rooms["sky-harbor"].push(["Claude", time(), "Option B: a nav modifier " +
        "on the bridge. It closes every gap and the bake time stays flat."]),
    write(room, text) {
      rooms[room].push(["You", time(), text]);
      if (thanked.has(room) || room === "builds") return;
      thanked.add(room);
      const [who] = rooms[room][0];
      set(() => {
        rooms[room]?.push([who, time(), "Thanks, that helps."]);
        changed();
      }, 6000);
    },
  };
};
