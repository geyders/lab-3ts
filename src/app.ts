import { LibraryManager } from './services';
import { LibraryApp } from './library';

// Ініціалізація додатку
document.addEventListener('DOMContentLoaded', () => {
  // Ініціалізуємо менеджер бібліотеки
  window.libraryManager = new LibraryManager();

  // Ініціалізуємо головний додаток
  window.app = new LibraryApp();
});
