/* NEXA Forge — Modal System */

let _activeModal = null;

function openModal({ title, content, footer, size = 'md', onClose }) {
  closeModal();

  const maxWidth = { sm: '400px', md: '520px', lg: '680px', xl: '860px' }[size] || '520px';

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', title);

  backdrop.innerHTML = `
    <div class="modal" style="max-width:${maxWidth}" role="document">
      <div class="modal-header">
        <h2 class="modal-title">${title}</h2>
        <button class="modal-close" aria-label="Kapat" id="modal-close-btn">${Icons.x}</button>
      </div>
      <div class="modal-body">${content}</div>
      ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
    </div>
  `;

  document.body.appendChild(backdrop);
  _activeModal = backdrop;

  backdrop.querySelector('#modal-close-btn').addEventListener('click', closeModal);
  backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(); });
  document.addEventListener('keydown', _handleEsc);

  const firstInput = backdrop.querySelector('input, textarea, select, button:not(#modal-close-btn)');
  if (firstInput) setTimeout(() => firstInput.focus(), 50);

  return backdrop;
}

function closeModal() {
  if (!_activeModal) return;
  _activeModal.remove();
  _activeModal = null;
  document.removeEventListener('keydown', _handleEsc);
}

function _handleEsc(e) {
  if (e.key === 'Escape') closeModal();
}

function confirmModal({ title, message, confirmLabel = 'Onayla', danger = false, onConfirm }) {
  openModal({
    title,
    content: `<p style="color:var(--text-secondary);font-size:14px;line-height:1.6">${message}</p>`,
    footer: `
      <button class="btn btn-ghost" id="confirm-cancel">İptal</button>
      <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="confirm-ok">${confirmLabel}</button>
    `,
  });
  document.getElementById('confirm-cancel').addEventListener('click', closeModal);
  document.getElementById('confirm-ok').addEventListener('click', () => {
    closeModal();
    if (onConfirm) onConfirm();
  });
}

window.openModal    = openModal;
window.closeModal   = closeModal;
window.confirmModal = confirmModal;
