import { closeDialog } from "./dialog-focus.mjs";
// Informational surfaces only. Transactional confirmation handlers retain ownership.
export function installInformationDialog(
  dialog,
  { closeButton, getTrigger = () => null, onClose = () => {} } = {},
) {
  let pressedOutside = false;
  const outside = (event) => {
    const b = dialog.getBoundingClientRect();
    return (
      event.target === dialog &&
      (event.clientX < b.left ||
        event.clientX > b.right ||
        event.clientY < b.top ||
        event.clientY > b.bottom)
    );
  };
  const dismiss = () => {
    const trigger = getTrigger();
    onClose();
    closeDialog(dialog, () => {
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    });
  };
  const cancel = (event) => {
    event.preventDefault();
    dismiss();
  };
  const down = (event) => {
    pressedOutside = outside(event);
  };
  const click = (event) => {
    if (pressedOutside && outside(event)) dismiss();
    pressedOutside = false;
  };
  closeButton?.addEventListener("click", dismiss);
  dialog.addEventListener("cancel", cancel);
  dialog.addEventListener("pointerdown", down);
  dialog.addEventListener("click", click);
  dialog.dataset.informationDialog = "true";
  return {
    open: () => {
      if (!dialog.open) dialog.showModal();
    },
    dismiss,
    dispose: () => {
      closeButton?.removeEventListener("click", dismiss);
      dialog.removeEventListener("cancel", cancel);
      dialog.removeEventListener("pointerdown", down);
      dialog.removeEventListener("click", click);
    },
  };
}
