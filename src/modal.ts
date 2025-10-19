type AlertType = 'success' | 'danger' | 'warning' | 'info';

interface BootstrapModal {
  show(): void;
  hide(): void;
}

interface BootstrapStatic {
  Modal: {
    getInstance(el: HTMLElement): BootstrapModal | null;
    new (el: HTMLElement): BootstrapModal;
  };
}

interface User {
  getId(): string;
  getName(): string;
  canBorrowMore(): boolean;
}

interface LibraryManager {
  getAllUsers(): User[];
}

declare global {
  interface Window {
    bootstrap: BootstrapStatic;
    libraryManager: LibraryManager;
  }
}

export class ModalManager {
  static showBorrowModal(
    bookId: string,
    onConfirm: (userId: string) => void
  ): void {
    const users: User[] = window.libraryManager
      .getAllUsers()
      .filter((user) => user.canBorrowMore());

    const userSelect = document.getElementById(
      'borrowUserSelect'
    ) as HTMLSelectElement;
    userSelect.innerHTML = '<option value="">Виберіть користувача</option>';

    users.forEach((user) => {
      const option = document.createElement('option');
      option.value = user.getId();
      option.textContent = `${user.getName()} (${user.getId()})`;
      userSelect.appendChild(option);
    });

    const oldBtn = document.getElementById('confirmBorrowBtn');
    const newBtn = oldBtn?.cloneNode(true) as HTMLButtonElement;
    oldBtn?.parentNode?.replaceChild(newBtn, oldBtn);

    newBtn.onclick = () => {
      const userId = userSelect.value;
      if (userId) {
        onConfirm(userId);
        this.hideBorrowModal();
      } else {
        this.showAlert('Будь ласка, виберіть користувача', 'warning');
      }
    };

    const modalEl = document.getElementById('borrowModal');
    if (modalEl) {
      const bootstrapModal = window.bootstrap.Modal;
      let modal = bootstrapModal.getInstance(modalEl);
      if (!modal) modal = new bootstrapModal(modalEl);
      modal.show();
    }
  }

  static hideBorrowModal(): void {
    const modalEl = document.getElementById('borrowModal');
    if (modalEl) {
      const modal = window.bootstrap.Modal.getInstance(modalEl);
      modal?.hide();
    }
  }

  static showAlert(message: string, type: AlertType): void {
    const alertContainer = document.getElementById('alertContainer');
    if (!alertContainer) return;

    const alertId = `alert_${Date.now()}`;
    alertContainer.innerHTML = `
      <div id="${alertId}" class="alert alert-${type} alert-dismissible fade show" role="alert">
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
      </div>
    `;

    setTimeout(() => {
      const alert = document.getElementById(alertId);
      if (alert) alert.remove();
    }, 5000);
  }
}
