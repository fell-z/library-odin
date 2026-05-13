const myLibrary = [];

class Book {
  constructor(title, author, pageCount, hasRead) {
    this.id = crypto.randomUUID();
    this.title = title;
    this.author = author;
    this.pageCount = pageCount;
    this.hasRead = hasRead;
  }

  toggleRead() {
    this.hasRead = !this.hasRead;
  }
}

function addBookToLibrary(title, author, pageCount, hasRead) {
  const book = new Book(title, author, pageCount, hasRead);

  myLibrary.push(book);

  return book;
}

function removeBookFromLibrary(bookId) {
  const bookIndex = myLibrary.findIndex((book) => book.id === bookId);
  myLibrary.splice(bookIndex, 1);
}

function newBookElement(book) {
  const template = document.getElementById("book-template");
  const newBookCard = document.importNode(template.content, true);

  newBookCard.querySelector(".book-card").dataset.bookId = book.id;
  newBookCard.querySelector(".title").textContent = book.title;
  newBookCard.querySelector(".author").textContent += book.author;
  newBookCard.querySelector(".page-count").textContent += book.pageCount;
  newBookCard.querySelector(".has-read").textContent += book.hasRead ? "Read" : "Unread";

  // I'm doing as the project page says, but as I use a function to create new HTML elements,
  // I don't see the need to use a data attribute with the ID. I could just use the 'book' function param
  // to remove the book without finding its index using the ID. Although this would make the data
  // more coupled to the display logic.
  newBookCard.querySelector(".remove-book-button").addEventListener("click", (e) => {
    const bookCard = e.target.parentElement.parentElement;
    const bookId = bookCard.dataset.bookId;

    removeBookFromLibrary(bookId);

    bookCard.remove();
  });

  newBookCard.querySelector(".toggle-read-button").addEventListener("click", (e) => {
    const bookCard = e.target.parentElement.parentElement;
    const bookId = bookCard.dataset.bookId;

    const book = myLibrary.find((book) => book.id === bookId);
    book.toggleRead();

    bookCard.querySelector(".has-read").textContent =
      "Status: " + (book.hasRead ? "Read" : "Unread");
  });

  return newBookCard;
}

function renderBooks() {
  const bookGrid = document.querySelector(".book-grid");

  for (const book of myLibrary) {
    bookGrid.appendChild(newBookElement(book));
  }
}

document.addEventListener("DOMContentLoaded", renderBooks);

document.querySelector('button[command="close"]').addEventListener("click", (e) => {
  const formElement = e.target.parentElement.parentElement;
  formElement.reset();
});

document.querySelector("#new-book-modal form").addEventListener("submit", (e) => {
  const formElement = e.target;

  if (anyErrors(formElement)) {
    e.preventDefault();
    return;
  }

  const formData = new FormData(e.target);
  const bookValues = Array.from(formData.values());

  const book = addBookToLibrary(...bookValues);

  const bookGrid = document.querySelector(".book-grid");
  bookGrid.appendChild(newBookElement(book));

  formElement.reset();
});

function anyErrors(form) {
  const titleField = form.querySelector(`[name="title"]`);
  const authorField = form.querySelector(`[name="author"]`);
  const pageCountField = form.querySelector(`[name="page_count"]`);

  for (const field of form.elements) {
    if ("setCustomValidity" in field) {
      field.setCustomValidity("");
    }
  }

  if (!form.checkValidity()) {
    if (titleField.validity.valueMissing) {
      titleField.setCustomValidity("Please insert a title for the book.");
    } else if (authorField.validity.valueMissing) {
      authorField.setCustomValidity("Please enter the book's author's name.");
    } else if (pageCountField.validity.valueMissing) {
      pageCountField.setCustomValidity("Please enter the book's number of pages");
    }

    form.reportValidity();
    return true;
  }

  return false;
}
