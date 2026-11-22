# 📚 BookNook – A Small Online Library

BookNook is a simple online library management application where users can explore books, add new books, view book details, borrow books, and manage their borrowed books.

The main goal of BookNook is to make book management and borrowing easier through a clean, responsive, and user-friendly interface.

## 🌐 Live Demo

- **Live Website:** https://booknook-client-gf1s.vercel.app/
- **GitHub Repository:** https://github.com/hm-fullstackdeveloper/booknook-client

## ✨ Features

### 🏠 Home Page
- Attractive homepage with a responsive banner/slider.
- New Arrivals section displaying the latest books.
- Book cards with images, titles, authors, and categories.
- Additional sections to improve the user experience.
- Responsive Navbar and Footer.

### 📖 Book Management
- Browse all available books.
- Add new books to the library.
- View detailed information about each book.
- Update existing book information.
- Delete books from the library.
- Display available book copies.

### 🔐 Authentication
- Secure user authentication using Better Auth.
- User registration and login.
- Social authentication support, depending on configured providers.
- Protected routes for authenticated users.
- User profile management.

### 📚 Borrow Management
- Borrow books from the Book Details page.
- Store borrowing information in MongoDB.
- View borrowed books on the My Borrows page.
- Track borrowing and return dates.
- Return borrowed books.
- Manage available book copies.

### 👤 User Dashboard
- Add Book page for adding new books.
- My Books page for managing added books.
- My Borrows page for viewing borrowed books.
- Profile page for managing user information.

### 📱 Responsive Design
- Mobile-friendly layout.
- Tablet and desktop support.
- Clean and consistent UI.
- Interactive buttons and cards.

## 🛠️ Technologies Used

### Frontend
- Next.js 16
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide React Icons

### Backend
- Node.js
- Express.js
- MongoDB
- MongoDB Node.js Driver
- CORS
- dotenv
- Multer (for file uploads)

### Authentication
- Better Auth
- MongoDB Adapter
- Google / GitHub OAuth (when configured)

### Deployment
- Vercel (Frontend)
- Backend deployment platform configured separately

## 📂 Project Structure

### Client Side

```text
booknook-client/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── add-book/
│   │   ├── books/
│   │   │   └── [id]/
│   │   ├── login/
│   │   ├── my-books/
│   │   ├── my-borrows/
│   │   ├── profile/
│   │   ├── register/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   └── avatar/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   ├── lib/
│   └── ...
│
├── .env.local
├── package.json
└── README.md
```

## 🚀 Getting Started

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/hm-fullstackdeveloper/booknook-client.git
```

### 2. Navigate to the Project Folder

```bash
cd booknook-client
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory.

```env
# Backend API
API_URL=http://localhost:5000

# MongoDB Connection
MONGO_CLIENT_DB_URL=your_mongodb_connection_string

# Better Auth
BETTER_AUTH_SECRET=your_secret_key
BETTER_AUTH_URL=http://localhost:3000

# Google OAuth (if configured)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# GitHub OAuth (if configured)
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
```

**Important:** Replace the placeholder values with your actual credentials. Never upload `.env.local` or expose secret keys on GitHub.

### 5. Start the Development Server

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

## 🔌 API Endpoints

The backend uses Express.js and MongoDB to manage books and borrowing information.

### 📖 Book APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/books` | Get all books |
| GET | `/books/:id` | Get a single book |
| POST | `/books` | Add a new book |
| PATCH | `/books/:id` | Update book information |
| DELETE | `/books/:id` | Delete a book |

### 📚 Borrow APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/borrows` | Borrow a book |
| GET | `/borrows` | Get borrowed books |
| DELETE | `/borrows/:id` | Return a borrowed book |

### Borrowing Workflow

1. A user selects a book.
2. The user opens the Book Details page.
3. The user clicks the Borrow This Book button.
4. Borrowing information is saved in the database.
5. Available copies are decreased.
6. The borrowed book appears on the My Borrows page.
7. When the user returns the book, the borrowing record is removed and available copies are increased.

## 🗄️ Database Structure

The application uses MongoDB for data storage.

### Books Collection

A book document contains information such as:

```js
{
  _id: "book_id",
  title: "The Great Gatsby",
  author: "F. Scott Fitzgerald",
  category: "Fiction",
  copies: 5,
  description: "A classic novel...",
  userName: "User Name",
  userEmail: "user@example.com",
  image: "book-image-url",
  dateAdded: "2026-11-22"
}
```

### Borrows Collection

A borrowing document contains information such as:

```js
{
  _id: "borrow_id",
  bookId: "book_id",
  bookTitle: "The Great Gatsby",
  bookImage: "book-image-url",
  userEmail: "user@example.com",
  borrowDate: "2026-11-22",
  returnDate: "2026-11-29"
}
```

## 🔒 Security & Validation

- Authentication is handled through Better Auth.
- Private pages require user authentication.
- User-specific borrowing records should be filtered by authenticated user identity.
- Book availability should be checked before borrowing.
- Users should not borrow the same book multiple times when a previous borrowing is still active.
- Backend APIs should validate incoming data.
- Protected API endpoints should verify the authenticated user's identity.

## 🎯 Future Improvements

- Advanced book search and filtering.
- Book reviews and ratings.
- Book categories and sorting.
- Borrowing history.
- Due-date reminders.
- Admin dashboard.
- Improved availability management.

## 👨‍💻 Author

**Tariqul Islam Howlader**

Full-Stack Web Developer

- **GitHub:** https://github.com/hm-fullstackdeveloper
- **LinkedIn:** https://www.linkedin.com/in/tariqulislamhawlader/

## 📄 License

This project was developed for educational and learning purposes.