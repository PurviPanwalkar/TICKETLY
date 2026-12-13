# TICKETLY – Event Ticket Booking System

TICKETLY is a full-stack Event Ticket Booking System developed as part of the Incubyte TDD assessment.

The application allows users to explore events, search and filter available events, book tickets, manage their bookings, and cancel reservations. It also provides administrative functionality for managing events.

The project was developed using React for the frontend and FastAPI for the backend, with SQLite as the database.

---

## 1. Project Overview

TICKETLY is designed to provide a simple and user-friendly platform for event discovery and ticket booking.

Users can create an account, log in securely, browse available events, view event details, book tickets, and manage their reservations.

Administrators have additional access to create and manage events through the application.

The main objective of this project was to build a functional full-stack application while following Test-Driven Development (TDD) principles and maintaining proper backend validation, authentication, and booking business rules.

## 2. Key Features

### User Features

- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- Browse available events.
- Search events by relevant information.
- Filter events.
- View event details and images.
- Book event tickets.
- View personal booking history.
- Cancel existing bookings.
- Responsive user interface.

### Admin Features

- Dedicated administrator login.
- Admin dashboard.
- Create new events.
- Manage existing events.
- Update event information.
- Delete events.
- Manage event availability.

### Booking Features

- Ticket availability validation.
- Prevention of bookings exceeding available seats.
- Validation of ticket quantities.
- Booking cancellation.
- Automatic seat availability updates.
- Protection against invalid booking requests.

## 3. Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | Frontend development |
| Vite 8 | Development server and build tool |
| Tailwind CSS 4 | Styling and responsive design |
| React Router 7 | Application navigation |
| Axios | API communication |
| Framer Motion | Animations |
| Lucide React | Icons |
| Recharts | Charts and data visualization |

### Backend

| Technology | Purpose |
|---|---|
| Python 3.12 | Backend programming |
| FastAPI | REST API development |
| SQLAlchemy 2 | Database ORM |
| SQLite | Database |
| Python-JOSE | JWT authentication |
| Pydantic | Data validation |
| Uvicorn | ASGI server |
| Pytest | Backend testing |
| HTTPX | API testing |

### Development Tools

- Visual Studio Code
- Git
- GitHub
- Postman / Swagger UI
- ChatGPT
- OpenAI Codex

## 4. Project Architecture

TICKETLY follows a frontend-backend architecture.

The React frontend communicates with the FastAPI backend through REST APIs.

The backend handles authentication, business logic, event management, booking operations, and database interactions.

### Application Flow

1. Users interact with the React frontend.
2. Axios sends HTTP requests to the FastAPI backend.
3. FastAPI validates incoming requests.
4. SQLAlchemy communicates with the SQLite database.
5. The backend returns the appropriate response.
6. React updates the interface based on the response.

### Project Structure

```text
TICKETLY/
│
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   │
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   └── ...
│   │
│   ├── package.json
│   └── vite.config.js
│
├── prompts/
│   └── AI development conversation histories
│
├── screenshots/
│   └── Application screenshots
│
└── README.md
```

## 5. Installation Requirements

Before running the application, make sure the following tools are installed:

- Python 3.12 or later.
- Node.js and npm.
- Git.
- Visual Studio Code or another code editor.
- A modern web browser.

Check the installed versions:

```bash
python --version
node --version
npm --version
git --version
```

## 6. Backend Setup

### Step 1: Navigate to the backend directory

```bash
cd backend
```

### Step 2: Create a virtual environment

```bash
python -m venv venv
```

### Step 3: Activate the virtual environment

For Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### Step 4: Install dependencies

```bash
pip install -r requirements.txt
```

### Step 5: Configure environment variables

Create a `.env` file inside the backend directory.

Use the following configuration:

```env
DATABASE_URL=sqlite:///./ticketly.db
SECRET_KEY=replace-with-a-secure-secret
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

Generate a secure secret key before using the application outside local development.

### Step 6: Start the backend server

```bash
uvicorn app.main:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

FastAPI interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

Alternative API documentation:

```text
http://127.0.0.1:8000/redoc
```

## 7. Frontend Setup

Open another terminal.

### Step 1: Navigate to the frontend directory

```bash
cd frontend
```

### Step 2: Install dependencies

```bash
npm install
```

### Step 3: Start the development server

```bash
npm run dev
```

The frontend will be available at the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

Make sure the backend server is running before using features that require API communication.

## 8. Environment Variables

The backend uses environment variables for database configuration and authentication settings.

| Variable | Description | Example |
|---|---|---|
| DATABASE_URL | Database connection string | sqlite:///./ticketly.db |
| SECRET_KEY | Secret key used for JWT authentication | Secure secret |
| ALGORITHM | JWT signing algorithm | HS256 |
| ACCESS_TOKEN_EXPIRE_MINUTES | Token expiration duration | 30 |

The example configuration is available in:

```text
backend/.env.example
```

Important:

- Never commit the actual `.env` file.
- Do not expose secret keys or credentials.
- Use secure environment variables in production.

## 9. Running the Application

To run the complete application, two terminals are required.

### Terminal 1 – Backend

```powershell
cd backend
.\venv\Scripts\Activate.ps1
uvicorn app.main:app --reload
```

### Terminal 2 – Frontend

```powershell
cd frontend
npm run dev
```

Open the frontend in your browser:

```text
http://localhost:5173
```

The application is now ready to use.

### Basic Application Workflow

1. Register a new user account.
2. Log in using the registered credentials.
3. Explore the available events.
4. Search and filter events.
5. Select an event.
6. Book the required number of tickets.
7. Navigate to My Bookings.
8. View booking information.
9. Cancel a booking when required.
10. Log in as an administrator to manage events.

## 10. API Documentation

The backend is built using FastAPI and exposes REST API endpoints for different application functionalities.

The interactive Swagger documentation is available at:

```text
http://127.0.0.1:8000/docs
```

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/me | Retrieve current user information |

### Event Management APIs

The event management functionality supports:

- Retrieving available events.
- Viewing individual event details.
- Creating events.
- Updating event information.
- Deleting events.
- Managing event availability.

### Booking APIs

The booking functionality supports:

- Creating ticket bookings.
- Retrieving user bookings.
- Cancelling bookings.
- Updating available ticket quantities.

Refer to Swagger UI for the complete endpoint list, request parameters, response formats, and authentication requirements.

## 11. Testing and Test Report

Testing was an important part of the development process.

Pytest was used to test backend functionality, API behavior, authentication, and booking business rules.

### Running Backend Tests

Navigate to the backend directory:

```bash
cd backend
```

Activate the virtual environment:

```powershell
.\venv\Scripts\Activate.ps1
```

Run the complete test suite:

```bash
python -m pytest -v
```

### Latest Backend Test Results

| Metric | Result |
|---|---|
| Testing Framework | Pytest |
| Total Tests Passed | 15 |
| Failed Tests | 0 |
| Warnings | 62 |
| Overall Result | PASSED |

**Test Execution Summary:**

```text
15 passed, 62 warnings in 13.29s
```

### Areas Covered by Testing

The backend tests cover:

- User registration.
- Authentication and login.
- Event-related API functionality.
- Ticket booking.
- Booking cancellation.
- Booking business rules.
- Ticket quantity validation.
- Invalid ticket quantities.
- Prevention of invalid booking operations.

Additional validation includes checking that zero, negative, and decimal ticket quantities are rejected with HTTP 422 responses.

### Frontend Build Verification

To verify the frontend production build:

```bash
cd frontend
npm run build
```

A successful build confirms that Vite can compile the frontend application for production.

### Manual Application Testing

The following end-to-end workflows were also manually tested:

| Test Scenario | Result |
|---|---|
| User registration | Passed |
| User login | Passed |
| Event exploration | Passed |
| Event search and filtering | Passed |
| Event images | Passed |
| Ticket booking | Passed |
| My Bookings | Passed |
| Booking cancellation | Passed |
| Admin login | Passed |
| Admin event management | Passed |

**Overall:** All the listed manual testing scenarios passed successfully.

For detailed testing results, environment information,
and test execution summaries, see [TEST_REPORT.md](./TEST_REPORT.md).

## 12. Application Screenshots

The following screenshots demonstrate the user interface and major functionalities of the TICKETLY application.

### 12.1 Home Page

![Home Page](./screenshots/home1.png)

![Home Page - Additional View](./screenshots/home2.png)

![Home Page - Features](./screenshots/home3.png)

![Home Page - Events](./screenshots/home4.png)

![Home Page - Footer](./screenshots/home5.png)

### 12.2 User Authentication

**Login Page**

![Login Page](./screenshots/login.png)

**Registration Page**

![Registration Page](./screenshots/Signup.png)

### 12.3 Event Exploration

**Explore Events**

![Explore Events](./screenshots/explore%20event%20.png)

**Event Search**

![Event Search](./screenshots/search.png)

**About Page**

![About Page](./screenshots/about.png)

### 12.4 Ticket Booking

**Book Tickets**

![Book Tickets](./screenshots/Bookticket.png)

**Confirm Booking**

![Confirm Booking](./screenshots/confirm%20booking%20.png)

**Booking History**

![Booking History](./screenshots/Booking%20history.png)

**Cancelled Booking**

![Cancelled Booking](./screenshots/cancelled%20booking.png)

### 12.5 User Profile

![User Profile](./screenshots/userprofile.png)

### 12.6 Admin Dashboard

**Admin Dashboard**

![Admin Dashboard](./screenshots/Admindashboard.png)

**Event Management**

![Event Management](./screenshots/EventManagement.png)

**Create New Event**

![Create New Event](./screenshots/create%20new%20event.png)

**Edit Event**

![Edit Event](./screenshots/Edit%20event.png)

**Delete Event**

![Delete Event](./screenshots/deleteevent.png)

**Add More Seats**

![Add More Seats](./screenshots/add%20more%20seats.png)

### 12.7 Test-Driven Development

![TDD Testing](./screenshots/TDD.png)
These screenshots provide a visual overview of the application's functionality and user experience.

## 13. My AI Usage

### AI Tools I Used

During the development of TICKETLY, I used a few AI tools to help me when I got stuck or needed a better understanding of something.

- **ChatGPT (OpenAI):** I mainly used it for technical guidance, understanding backend concepts, debugging errors, and finding possible solutions to development issues.
- **OpenAI Codex:** I used it for coding assistance and exploring ways to implement certain features.

### How I Used AI During Development

**1. Frontend Development**

I designed and developed the frontend of TICKETLY myself using React and Tailwind CSS. I worked on the page layouts, UI design, reusable components, navigation, and overall look and feel of the application.

Whenever I faced difficulties with implementation or frontend integration, I used AI tools to understand the issue and explore possible solutions.

**2. Backend Development**

While working on the backend, I used ChatGPT and Codex for guidance on topics such as FastAPI, SQLite, SQLAlchemy, user authentication, JWT tokens, and API development.

They helped me understand how different parts of the backend work together, especially registration, login, event management, and ticket booking.

**3. Debugging and Fixing Errors**

During development, I faced a few issues with installing dependencies, running the backend, connecting the frontend to the APIs, and implementing registration and login.

I used AI tools to understand the error messages, identify possible reasons, and find ways to fix them. I then applied and tested the solutions in my local project.

**4. Testing and Improving the Application**

I also used AI to understand how to test different features and think about situations that could cause problems, such as duplicate registrations, incorrect passwords, insufficient available seats, and booking cancellations.

This helped me think beyond just making a feature work and consider how it should behave in different situations.

### My Experience and Reflection

Using AI during this project made my development process easier and helped me learn things that I was not completely familiar with.

One thing I found especially useful was getting explanations when I encountered errors. Instead of randomly trying different solutions, I could understand what might be causing the problem and work towards fixing it.

At the same time, I understood that AI suggestions are not always correct or suitable for every project. I had to review the suggestions, understand the code, make changes according to my application, and test whether everything worked properly.

I see AI as a tool that supports my learning and development, not something that replaces my own effort or understanding.

Overall, working with AI helped me improve my problem-solving approach, learn new technical concepts, and become more confident while developing TICKETLY.

### AI Conversation History

To maintain transparency regarding AI assistance, the complete AI conversation histories used during development are maintained separately in the project's `prompts/` directory.

These records provide additional context about how AI tools were used throughout development.

## 14. Future Improvements

Although the current application implements the main event booking functionalities, several improvements could be introduced in future versions.

- Integration of an online payment gateway.
- Email notifications for booking confirmations.
- QR-code-based digital tickets.
- Improved event recommendation functionality.
- Advanced event filtering and sorting.
- User profile management.
- Improved analytics for administrators.
- Deployment using cloud hosting.
- Migration from SQLite to PostgreSQL for production use.
- Additional automated frontend and integration tests.

---

## Conclusion

TICKETLY was developed as a full-stack event ticket booking application with a focus on functionality, usability, authentication, and backend business logic.

Working on this project provided practical experience with React, FastAPI, SQLAlchemy, SQLite, REST APIs, JWT authentication, and automated testing.

It also helped me understand the importance of validating user inputs, handling errors, testing different scenarios, and maintaining a structured development workflow.

The project represents my learning and implementation of full-stack development concepts through a practical application.
