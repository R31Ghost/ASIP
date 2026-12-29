/* To-dos and the focus. A focus is a to-do that was picked, the same entry.
   `data` holds { tasks, focus, lead } and stays the owner of all of it. */
"use strict";
Kit.features.tasks = (data, { most = 3, id = () => "t" + Date.now() } = {}) => {
  const find = (id) => data.tasks.find((t) => t.id === id);
  const place = (id) => data.focus.indexOf(id);
  const lead = () => data.lead || data.focus[0];

  const make = (title, bucket = "today") => ({
    id: id(), title, proj: "", next: "", note: "", b: bucket,
  });
  function unfocus(id) {
    data.focus = data.focus.filter((x) => x !== id);
    if (data.lead === id) data.lead = data.focus[0];
  }
  return {
    find,
    place, // where it is in the focus, or -1
    lead,
    unfocus,
    current: () => find(lead()),
    inFocus: () => data.focus.map(find),
    full: () => data.focus.length >= most,
    add(title, bucket) {
      const t = make(title, bucket);
      data.tasks.unshift(t);
      return t;
    },
    edit(id, values) {
      const t = find(id);
      for (const [name, text] of Object.entries(values)) t[name] = text.trim();
    },
    move(id, bucket) {
      find(id).b = bucket;
      unfocus(id);
    },
    /* Puts a task in focus, in place of another one if a slot is given. */
    focus(id, slot = data.focus.length) {
      if (slot >= most) return false;
      find(id).b = "today";
      data.focus[slot] = id;
      data.lead = id;
      return true;
    },
    follow: (id) => (data.lead = id),
    step(by) {
      const n = data.focus.length;
      if (n < 2) return false;
      data.lead = data.focus[(place(lead()) + n + by) % n];
      return true;
    },
    search(bucket, words) {
      const wanted = words.trim().toLowerCase();
      return data.tasks.filter(
        (t) =>
          t.b === bucket &&
          [t.title, t.proj, t.next].join(" ").toLowerCase().includes(wanted),
      );
    },
  };
};
