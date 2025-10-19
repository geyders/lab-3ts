export interface ILibraryItem {
  getId(): string;
}

export class User {
  private borrowedBooksArr: Book[] = [];

  constructor(
    public id: string,
    public name: string,
    public email: string
  ) {}

  getId(): string {
    return this.id;
  }

  getName(): string {
    return this.name;
  }

  getEmail(): string {
    return this.email;
  }

  getBorrowedBooks(): Book[] {
    return this.borrowedBooksArr;
  }

  canBorrowMore(): boolean {
    return this.borrowedBooksArr.length < 3;
  }

  borrowBook(book: Book): void {
    if (this.canBorrowMore()) {
      this.borrowedBooksArr.push(book);
      book.borrow(this);
    }
  }

  returnBook(book: Book): void {
    this.borrowedBooksArr = this.borrowedBooksArr.filter(
      (b) => b.getId() !== book.getId()
    );
    book.return();
  }

  hasBorrowed(book: Book): boolean {
    return this.borrowedBooksArr.some((b) => b.getId() === book.getId());
  }
}

export class Book implements ILibraryItem {
  private isAvailable: boolean = true;
  private borrowedBy?: User;

  constructor(
    public id: string,
    public title: string,
    public author: string,
    public year: number,
    isAvailable: boolean = true,
    borrowedBy?: User
  ) {
    this.isAvailable = isAvailable;
    this.borrowedBy = borrowedBy;
  }

  getId(): string {
    return this.id;
  }

  getTitle(): string {
    return this.title;
  }

  getAuthor(): string {
    return this.author;
  }

  getYear(): number {
    return this.year;
  }

  getIsAvailable(): boolean {
    return this.isAvailable;
  }

  getBorrowedBy(): User | undefined {
    return this.borrowedBy;
  }

  borrow(user: User): void {
    this.isAvailable = false;
    this.borrowedBy = user;
  }

  return(): void {
    this.isAvailable = true;
    this.borrowedBy = undefined;
  }
}
