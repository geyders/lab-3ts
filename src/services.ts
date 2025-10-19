import { Book, User, ILibraryItem } from './models';
import { StorageService } from './storage';

export class Library<T extends ILibraryItem> {
  private items: Map<string, T> = new Map();

  add(item: T): void {
    this.items.set(item.getId(), item);
  }

  remove(id: string): boolean {
    return this.items.delete(id);
  }

  find(id: string): T | undefined {
    return this.items.get(id);
  }

  findAll(): T[] {
    return Array.from(this.items.values());
  }

  findBy(predicate: (item: T) => boolean): T[] {
    return this.findAll().filter(predicate);
  }

  getCount(): number {
    return this.items.size;
  }

  clear(): void {
    this.items.clear();
  }
}

export class LibraryManager {
  private books: Library<Book> = new Library<Book>();
  private users: Library<User> = new Library<User>();

  constructor() {
    this.loadFromStorage();
  }

  addBook(book: Book): void {
    this.books.add(book);
    this.saveToStorage();
  }

  removeBook(bookId: string): boolean {
    const book = this.books.find(bookId);
    if (!book) return false;

    const borrower = book.getBorrowedBy();
    if (borrower) {
      borrower.returnBook(book);
    }

    const result = this.books.remove(bookId);
    if (result) this.saveToStorage();
    return result;
  }

  findBook(bookId: string): Book | undefined {
    return this.books.find(bookId);
  }

  findBooksByTitleOrAuthor(query: string): Book[] {
    const lowerQuery = query.toLowerCase();
    return this.books.findBy(
      (book) =>
        book.getTitle().toLowerCase().includes(lowerQuery) ||
        book.getAuthor().toLowerCase().includes(lowerQuery)
    );
  }

  getAllBooks(): Book[] {
    return this.books.findAll();
  }

  addUser(user: User): void {
    this.users.add(user);
    this.saveToStorage();
  }

  removeUser(userId: string): boolean {
    const user = this.users.find(userId);
    if (!user) return false;

    user.getBorrowedBooks().forEach((book) => book.return());
    const result = this.users.remove(userId);
    if (result) this.saveToStorage();
    return result;
  }

  findUser(userId: string): User | undefined {
    return this.users.find(userId);
  }

  getAllUsers(): User[] {
    return this.users.findAll();
  }

  borrowBook(bookId: string, userId: string): boolean {
    const book = this.findBook(bookId);
    const user = this.findUser(userId);

    if (!book || !user) return false;
    if (!book.getIsAvailable() || !user.canBorrowMore()) return false;

    user.borrowBook(book);
    this.saveToStorage();
    return true;
  }

  returnBook(bookId: string): boolean {
    const book = this.findBook(bookId);
    const user = book?.getBorrowedBy();
    if (!book || !user) return false;

    user.returnBook(book);
    this.saveToStorage();
    return true;
  }

  private saveToStorage(): void {
    const booksData = this.getAllBooks().map((b) => ({
      id: b.getId(),
      title: b.getTitle(),
      author: b.getAuthor(),
      year: b.getYear(),
      isAvailable: b.getIsAvailable(),
      borrowedById: b.getBorrowedBy()?.getId() || null,
    }));

    const usersData = this.getAllUsers().map((u) => ({
      id: u.getId(),
      name: u.getName(),
      email: u.getEmail(),
    }));

    StorageService.setItem('library_books', booksData);
    StorageService.setItem('library_users', usersData);
  }

  private loadFromStorage(): void {
    const booksData = StorageService.getItem<{
      id: string;
      title: string;
      author: string;
      year: number;
      isAvailable: boolean;
      borrowedById: string | null;
    }>('library_books');

    const usersData = StorageService.getItem<{
      id: string;
      name: string;
      email: string;
    }>('library_users');

    if (usersData) {
      usersData.forEach((u) => this.users.add(new User(u.id, u.name, u.email)));
    }

    if (booksData) {
      booksData.forEach((b) => {
        const borrower = b.borrowedById
          ? this.findUser(b.borrowedById)
          : undefined;
        const book = new Book(
          b.id,
          b.title,
          b.author,
          b.year,
          b.isAvailable,
          borrower
        );
        this.books.add(book);
        if (borrower) {
          borrower.borrowBook(book);
        }
      });
    }
  }

  clearStorage(): void {
    this.books.clear();
    this.users.clear();
    StorageService.clear();
  }
}
