// In-page dialog replacing window.prompt / window.confirm.
// Resolves with the trimmed text (input mode), true (confirm mode), or null if cancelled.
(function () {
  'use strict';

  // `modal` holds the dialog's DOM nodes: dialog, form, title, message, fieldWrap,
  // label, input, ok, cancel.
  function openDialog(modal, opts) {
    return new Promise((resolve) => {
      const isInput = opts.label !== undefined;
      modal.title.textContent = opts.title;
      modal.message.textContent = opts.message || '';
      modal.message.hidden = !opts.message;
      modal.fieldWrap.hidden = !isInput;
      modal.label.textContent = isInput ? opts.label : '';
      modal.input.value = opts.value || '';
      modal.ok.textContent = opts.okText || 'OK';
      modal.ok.classList.toggle('btn-danger', !!opts.danger);

      let result = null;

      const onSubmit = (event) => {
        event.preventDefault();
        if (isInput) {
          const text = modal.input.value.trim();
          if (!text) {
            modal.input.focus();
            return;
          }
          result = text;
        } else {
          result = true;
        }
        modal.dialog.close();
      };

      const onCancel = () => modal.dialog.close();

      const onClose = () => {
        modal.form.removeEventListener('submit', onSubmit);
        modal.cancel.removeEventListener('click', onCancel);
        modal.dialog.removeEventListener('close', onClose);
        resolve(result);
      };

      modal.form.addEventListener('submit', onSubmit);
      modal.cancel.addEventListener('click', onCancel);
      modal.dialog.addEventListener('close', onClose);
      modal.dialog.showModal();
      if (isInput) {
        modal.input.focus();
        modal.input.select();
      }
    });
  }

  window.WWM.ui = window.WWM.ui || {};
  window.WWM.ui.openDialog = openDialog;
})();
