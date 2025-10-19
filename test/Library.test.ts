import { expect } from 'chai';
import { LibraryManager } from '../src/services';
import { LibraryApp } from '../src/library';
import { Book, User } from '../src/models';

describe('LibraryManager Tests', () => {
  let libraryManager: LibraryManager;
  let app: LibraryApp;
  let book1: Book, book2: Book;
  let user1: User, user2: User;

  before(() => {
    libraryManager = new LibraryManager();
    app = new LibraryApp(libraryManager);

    book1 = new Book('b1', 'Harry Potter', 'J.K. Rowling', 1997);
    book2 = new Book('b2', 'Lord of the Rings', 'J.R.R. Tolkien', 1954);
    user1 = new User('u1', 'Alice', 'alice@example.com');
    user2 = new User('u2', 'Bob', 'bob@example.com');

    libraryManager.addBook(book1);
    libraryManager.addBook(book2);
    libraryManager.addUser(user1);
    libraryManager.addUser(user2);
  });

  it('should have 2 books after adding', () => {
    expect(libraryManager.getAllBooks()).to.have.length(2);
  });

  it('should have 2 users after adding', () => {
    expect(libraryManager.getAllUsers()).to.have.length(2);
  });

  it('should borrow a book successfully', () => {
    const success = libraryManager.borrowBook('b1', 'u1');
    expect(success).to.be.true;
    expect(book1.getIsAvailable()).to.be.false;
    expect(user1.getBorrowedBooks()).to.have.length(1);
  });

  it('should return a book successfully', () => {
    const success = libraryManager.returnBook('b1');
    expect(success).to.be.true;
    expect(book1.getIsAvailable()).to.be.true;
    expect(user1.getBorrowedBooks()).to.have.length(0);
  });

  it('should remove a book', () => {
    const success = libraryManager.removeBook('b2');
    expect(success).to.be.true;
    expect(libraryManager.getAllBooks()).to.have.length(1);
  });

  it('should remove a user', () => {
    const success = libraryManager.removeUser('u2');
    expect(success).to.be.true;
    expect(libraryManager.getAllUsers()).to.have.length(1);
  });
});
