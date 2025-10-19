import { LibraryManager } from './services';
import { Book, User } from './models';
import { Validators } from './validation';
import { ModalManager } from './modal';

export class LibraryApp {
  private currentBookPage: number = 1;
  private currentUserPage: number = 1;
  private readonly itemsPerPage: number = 5;

  constructor(private libraryManager: LibraryManager) {
    this.initializeEventListeners();
    this.renderBooks();
    this.renderUsers();
  }

  private initializeEventListeners(): void {
    document
      .getElementById('addBookBtn')
      ?.addEventListener('click', () => this.handleAddBook());
    document
      .getElementById('addUserBtn')
      ?.addEventListener('click', () => this.handleAddUser());
    document.getElementById('searchBooks')?.addEventListener('input', (e) => {
      this.handleSearchBooks((e.target as HTMLInputElement).value);
    });
    document
      .getElementById('prevBooksPage')
      ?.addEventListener('click', () => this.changeBookPage(-1));
    document
      .getElementById('nextBooksPage')
      ?.addEventListener('click', () => this.changeBookPage(1));
    document
      .getElementById('prevUsersPage')
      ?.addEventListener('click', () => this.changeUserPage(-1));
    document
      .getElementById('nextUsersPage')
      ?.addEventListener('click', () => this.changeUserPage(1));
  }

  private handleAddBook(): void {
    const title = (document.getElementById('bookTitle') as HTMLInputElement)
      .value;
    const author = (document.getElementById('bookAuthor') as HTMLInputElement)
      .value;
    const year = (document.getElementById('bookYear') as HTMLInputElement)
      .value;

    const validation = Validators.validateBookData(title, author, year);
    if (!validation.isValid) {
      ModalManager.showAlert(validation.errors.join('<br>'), 'danger');
      return;
    }

    const bookId = `book_${Date.now()}`;
    const book = new Book(bookId, title, author, parseInt(year));
    this.libraryManager.addBook(book);
    this.renderBooks();
    this.clearBookForm();
    ModalManager.showAlert('Книгу успішно додано!', 'success');
  }

  private handleAddUser(): void {
    const id = (document.getElementById('userId') as HTMLInputElement).value;
    const name = (document.getElementById('userName') as HTMLInputElement)
      .value;
    const email = (document.getElementById('userEmail') as HTMLInputElement)
      .value;

    const validation = Validators.validateUserData(id, name, email);
    if (!validation.isValid) {
      ModalManager.showAlert(validation.errors.join('<br>'), 'danger');
      return;
    }

    if (this.libraryManager.findUser(id)) {
      ModalManager.showAlert('Користувач з таким ID вже існує', 'danger');
      return;
    }

    const user = new User(id, name, email);
    this.libraryManager.addUser(user);
    this.renderUsers();
    this.clearUserForm();
    ModalManager.showAlert('Користувача успішно додано!', 'success');
  }

  private handleSearchBooks(query: string): void {
    if (query.trim() === '') {
      this.renderBooks();
      return;
    }
    const books = this.libraryManager.findBooksByTitleOrAuthor(query);
    this.renderBookList(books);
  }

  private handleBorrowBook(bookId: string): void {
    ModalManager.showBorrowModal(bookId, (userId: string) => {
      const success = this.libraryManager.borrowBook(bookId, userId);
      if (success) {
        this.renderBooks();
        this.renderUsers();
        ModalManager.showAlert('Книгу успішно позичено!', 'success');
      } else {
        const user = this.libraryManager.findUser(userId);
        if (user && !user.canBorrowMore()) {
          ModalManager.showAlert(
            'Користувач не може позичити більше 3 книг',
            'danger'
          );
        } else {
          ModalManager.showAlert('Не вдалося позичити книгу', 'danger');
        }
      }
    });
  }

  private handleReturnBook(bookId: string): void {
    const success = this.libraryManager.returnBook(bookId);
    if (success) {
      this.renderBooks();
      this.renderUsers();
      ModalManager.showAlert('Книгу успішно повернено!', 'success');
    } else {
      ModalManager.showAlert('Не вдалося повернути книгу', 'danger');
    }
  }

  private handleDeleteBook(bookId: string): void {
    if (confirm('Ви впевнені, що хочете видалити цю книгу?')) {
      this.libraryManager.removeBook(bookId);
      this.renderBooks();
      ModalManager.showAlert('Книгу видалено!', 'info');
    }
  }

  private handleDeleteUser(userId: string): void {
    if (confirm('Ви впевнені, що хочете видалити цього користувача?')) {
      this.libraryManager.removeUser(userId);
      this.renderUsers();
      ModalManager.showAlert('Користувача видалено!', 'info');
    }
  }

  private renderBooks(): void {
    const books = this.libraryManager.getAllBooks();
    this.renderBookList(books);
    this.updateBookPagination(books.length);
  }

  private renderBookList(books: Book[]): void {
    const bookList = document.getElementById('bookList');
    if (!bookList) return;

    const startIndex = (this.currentBookPage - 1) * this.itemsPerPage;
    const paginatedBooks = books.slice(
      startIndex,
      startIndex + this.itemsPerPage
    );

    bookList.innerHTML = paginatedBooks
      .map(
        (book) => `
      <div class="col-md-6 col-lg-4 mb-3">
        <div class="card h-100 ${book.getIsAvailable() ? '' : 'border-warning'}">
          <div class="card-body">
            <h5 class="card-title">${book.getTitle()}</h5>
            <h6 class="card-subtitle mb-2 text-muted">${book.getAuthor()}</h6>
            <p class="card-text">Рік: ${book.getYear()}</p>
            <p class="card-text">
              <span class="badge ${book.getIsAvailable() ? 'bg-success' : 'bg-warning'}">
                ${book.getIsAvailable() ? 'Доступна' : 'Позичена'}
              </span>
            </p>
          </div>
          <div class="card-footer">
            ${
              book.getIsAvailable()
                ? `<button class="btn btn-primary btn-sm" onclick="window.app.handleBorrowBook('${book.getId()}')">
                 Позичити
               </button>`
                : `<button class="btn btn-success btn-sm" onclick="window.app.handleReturnBook('${book.getId()}')">
                 Повернути
               </button>`
            }
            <button class="btn btn-danger btn-sm ms-1" onclick="window.app.handleDeleteBook('${book.getId()}')">
              Видалити
            </button>
          </div>
        </div>
      </div>
    `
      )
      .join('');
  }

  private renderUsers(): void {
    const users = this.libraryManager.getAllUsers();
    const userList = document.getElementById('userList');
    if (!userList) return;

    const startIndex = (this.currentUserPage - 1) * this.itemsPerPage;
    const paginatedUsers = users.slice(
      startIndex,
      startIndex + this.itemsPerPage
    );

    userList.innerHTML = paginatedUsers
      .map(
        (user) => `
      <div class="col-md-6 col-lg-4 mb-3">
        <div class="card h-100">
          <div class="card-body">
            <h5 class="card-title">${user.getName()}</h5>
            <h6 class="card-subtitle mb-2 text-muted">ID: ${user.getId()}</h6>
            <p class="card-text">Email: ${user.getEmail()}</p>
            <p class="card-text">
              Позичено книг: ${user.getBorrowedBooks().length}/3
              ${
                user.getBorrowedBooks().length >= 3
                  ? '<span class="badge bg-warning ms-1">Ліміт</span>'
                  : ''
              }
            </p>
          </div>
          <div class="card-footer">
            <button class="btn btn-danger btn-sm" onclick="window.app.handleDeleteUser('${user.getId()}')">
              Видалити
            </button>
          </div>
        </div>
      </div>
    `
      )
      .join('');

    this.updateUserPagination(users.length);
  }

  private changeBookPage(direction: number): void {
    const totalBooks = this.libraryManager.getAllBooks().length;
    const totalPages = Math.ceil(totalBooks / this.itemsPerPage);
    this.currentBookPage = Math.max(
      1,
      Math.min(this.currentBookPage + direction, totalPages)
    );
    this.renderBooks();
  }

  private changeUserPage(direction: number): void {
    const totalUsers = this.libraryManager.getAllUsers().length;
    const totalPages = Math.ceil(totalUsers / this.itemsPerPage);
    this.currentUserPage = Math.max(
      1,
      Math.min(this.currentUserPage + direction, totalPages)
    );
    this.renderUsers();
  }

  private updateBookPagination(totalItems: number): void {
    const totalPages = Math.ceil(totalItems / this.itemsPerPage);
    const pageInfo = document.getElementById('bookPageInfo');
    if (pageInfo)
      pageInfo.textContent = `Сторінка ${this.currentBookPage} з ${totalPages}`;

    const prevBtn = document.getElementById(
      'prevBooksPage'
    ) as HTMLButtonElement;
    const nextBtn = document.getElementById(
      'nextBooksPage'
    ) as HTMLButtonElement;
    if (prevBtn) prevBtn.disabled = this.currentBookPage === 1;
    if (nextBtn)
      nextBtn.disabled =
        this.currentBookPage === totalPages || totalPages === 0;
  }

  private updateUserPagination(totalItems: number): void {
    const totalPages = Math.ceil(totalItems / this.itemsPerPage);
    const pageInfo = document.getElementById('userPageInfo');
    if (pageInfo)
      pageInfo.textContent = `Сторінка ${this.currentUserPage} з ${totalPages}`;

    const prevBtn = document.getElementById(
      'prevUsersPage'
    ) as HTMLButtonElement;
    const nextBtn = document.getElementById(
      'nextUsersPage'
    ) as HTMLButtonElement;
    if (prevBtn) prevBtn.disabled = this.currentUserPage === 1;
    if (nextBtn)
      nextBtn.disabled =
        this.currentUserPage === totalPages || totalPages === 0;
  }

  private clearBookForm(): void {
    (document.getElementById('bookTitle') as HTMLInputElement).value = '';
    (document.getElementById('bookAuthor') as HTMLInputElement).value = '';
    (document.getElementById('bookYear') as HTMLInputElement).value = '';
  }

  private clearUserForm(): void {
    (document.getElementById('userId') as HTMLInputElement).value = '';
    (document.getElementById('userName') as HTMLInputElement).value = '';
    (document.getElementById('userEmail') as HTMLInputElement).value = '';
  }
}

// Глобальні методи для HTML
declare global {
  interface Window {
    app: LibraryApp;
  }
}
