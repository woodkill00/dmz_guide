let choices;
export async function mountKeyAccessEditor(
  host,
  { record, changed, render, api },
) {
  const box = document.createElement("section");
  box.className = "panel";
  box.innerHTML =
    "<h3>Room access dependencies</h3><p>Required locations are an AND chain: bring every required access key first. Possible identities are unconfirmed candidates, not guaranteed alternative entrances. Alternative entrance routes are OR choices; each route can contain multiple required keys (AND).</p>";
  host.append(box);
  const label = (text, control) => {
    const el = document.createElement("label");
    el.append(document.createTextNode(text), control);
    box.append(el);
  };
  const note = document.createElement("textarea");
  note.value = record.note;
  note.maxLength = 400;
  note.oninput = () => {
    record.note = note.value;
    changed();
  };
  label("Access explanation", note);
  if (record.status === "player-reported") {
    record.ownerReport ||= {
      date: new Date().toISOString().slice(0, 10),
      statement: "",
    };
    for (const [key, title, type] of [
      ["date", "Observation date", "date"],
      ["statement", "What did you observe?", "text"],
    ]) {
      const input = document.createElement("input");
      input.type = type;
      input.value = record.ownerReport[key];
      input.maxLength = 400;
      input.oninput = () => {
        record.ownerReport[key] = input.value;
        changed();
      };
      label(title, input);
    }
  }
  const status = document.createElement("p");
  status.textContent = "Loading registered access locations…";
  box.append(status);
  try {
    choices ||= api("/api/verification/index").then((data) =>
      data.subjects.filter(
        (s) => s.kind === "key" && s.category === "Room access dependencies",
      ),
    );
    const list = await choices;
    if (!box.isConnected) return;
    status.textContent =
      "Changes remain a draft until the owning editor previews and saves them.";
    const picker = document.createElement("select");
    picker.setAttribute("aria-label", "Access location to add");
    for (const row of list.filter((s) => s.recordId !== record.id)) {
      const option = document.createElement("option");
      option.value = row.recordId;
      option.textContent = row.name;
      picker.append(option);
    }
    box.append(picker);
    const normalize = () => {
      if (record.requiredUses.length || record.alternativeUses?.length) {
        record.status = "player-reported";
        record.ownerReport ||= {
          date: new Date().toISOString().slice(0, 10),
          statement: "",
        };
      } else if (record.possibleUses.length) {
        record.status = "unconfirmed-identity";
        delete record.ownerReport;
      } else {
        record.status = "unknown";
        record.sources = [];
        delete record.ownerReport;
      }
      changed();
      render();
    };
    const action = (title, fn) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = title;
      b.onclick = fn;
      box.append(b);
    };
    action("Add required access", () => {
      if (!picker.value || record.requiredUses.length >= 8) return;
      if (!record.requiredUses.includes(picker.value))
        record.requiredUses.push(picker.value);
      record.possibleUses = [];
      normalize();
    });
    action("Add unconfirmed identity", () => {
      if (!picker.value || record.possibleUses.length >= 8) return;
      if (!record.possibleUses.includes(picker.value))
        record.possibleUses.push(picker.value);
      record.requiredUses = [];
      delete record.alternativeUses;
      normalize();
    });
    let routeDraft = [];
    const routeStatus = document.createElement("p");
    box.append(routeStatus);
    action("Add key to entrance draft", () => {
      if (
        picker.value &&
        !routeDraft.includes(picker.value) &&
        routeDraft.length < 8
      )
        routeDraft.push(picker.value);
      routeStatus.textContent =
        "Entrance draft (all required): " +
        routeDraft
          .map((id) => list.find((s) => s.recordId === id)?.name || id)
          .join(" + ");
    });
    action("Add alternative entrance route", () => {
      if (!routeDraft.length || (record.alternativeUses || []).length >= 8)
        return;
      record.alternativeUses ||= [];
      record.alternativeUses.push(routeDraft);
      routeDraft = [];
      record.possibleUses = [];
      normalize();
    });
    for (const [index, route] of (record.alternativeUses || []).entries()) {
      const row = document.createElement("p");
      row.textContent =
        "Alternative " +
        (index + 1) +
        ": " +
        route
          .map((id) => list.find((s) => s.recordId === id)?.name || id)
          .join(" + ");
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Remove entrance route";
      remove.onclick = () => {
        record.alternativeUses.splice(index, 1);
        if (!record.alternativeUses.length) delete record.alternativeUses;
        normalize();
      };
      row.append(remove);
      box.append(row);
    }
    for (const key of ["requiredUses", "possibleUses"])
      for (const id of record[key]) {
        const row = document.createElement("p");
        row.textContent =
          (key === "requiredUses" ? "Required: " : "Unconfirmed: ") +
          (list.find((s) => s.recordId === id)?.name || id);
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Remove";
        remove.onclick = () => {
          record[key] = record[key].filter((x) => x !== id);
          normalize();
        };
        row.append(remove);
        box.append(row);
      }
  } catch (error) {
    choices = null;
    status.textContent =
      "Access picker unavailable: " +
      error.message +
      ". Keep this draft; no dependency was changed.";
  }
}
