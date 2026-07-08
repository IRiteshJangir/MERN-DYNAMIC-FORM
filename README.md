# MERN Dynamic Forms

This is a full-stack MERN web application for creating, customizing, managing, and submitting no-code dynamic forms. The project was built for the web development assignment requirement: an admin should be able to create fully customizable forms without writing code, and users should be able to fill those forms while responses are stored and available for review.

## Project Summary

The application has two main sides:

- **Admin side:** Create forms, add different field types, customize design, save drafts, publish forms, duplicate forms, delete forms, view responses, see basic analytics, and download responses as CSV.
- **User side:** Open a published form through a public link, fill it on any device, and submit responses.

## Tech Stack

- **Frontend:** React, Vite, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **ODM:** Mongoose
- **Icons:** Lucide React

## Folder Structure

```text
mern-dynamic-forms/
  backend/
    src/
      config/
        db.js
      models/
        Form.js
        Response.js
      routes/
        forms.js
        public.js
        responses.js
      server.js
    .env.example
    package.json

  frontend/
    src/
      services/
        api.js
      App.jsx
      main.jsx
      styles.css
    index.html
    vite.config.js
    package.json

  package.json
  README.md
```

## Features Implemented

- Create new dynamic forms from the admin panel
- Add multiple field types:
  - Text
  - Paragraph
  - Number
  - Email
  - Date
  - Dropdown
  - Checkbox
  - Radio
  - Rating
- Mark fields as required
- Add placeholders and help text
- Add custom options for dropdown, checkbox, and radio fields
- Customize form design:
  - Primary color
  - Background color
  - Font family
  - Text alignment
  - Rounded or square style
  - Submit button text
- Save form as draft
- Publish form for users
- Preview public form
- Duplicate existing form
- Edit existing form
- Delete form and its responses
- Submit user responses
- Store responses in MongoDB
- View response table
- View basic analytics for each field
- Download responses as CSV
- Responsive layout for desktop and mobile

## Assignment Requirement Mapping

| Assignment Requirement | Implementation |
| --- | --- |
| Admin can create customizable forms | Admin builder screen supports creating and editing forms |
| No-code interface | Fields and design are controlled through UI inputs |
| Text fields, dropdowns, checkboxes, radio buttons | All required field types are implemented |
| Customize layout, design, styling | Color, background, font, alignment, shape, and button text are customizable |
| Manage multiple forms | Admin can view, edit, duplicate, publish, and delete forms |
| Users can access and submit forms | Public form route `/f/:id` allows users to submit responses |
| Responsive and accessible | CSS layout works on desktop and mobile, with semantic form labels |
| Save responses in database | Responses are stored in MongoDB using the `Response` model |
| View/download/analyze data | Admin response page shows table, analytics, and CSV download |

## Prerequisites

Install these before running the project:

- Node.js
- npm
- MongoDB local server or MongoDB Atlas connection string

## How To Run The Project

Open a terminal in the project folder:

```bash
cd "C:\Users\Hp\OneDrive\Documents\New project\mern-dynamic-forms"
```

Install all dependencies:

```bash
npm run install:all
```

Create the backend environment file:

```bash
copy backend\.env.example backend\.env
```

Open `backend/.env` and set your MongoDB URL:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/dynamic_forms
CLIENT_URL=http://localhost:5173
```

For MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string.

Start frontend and backend together:

```bash
npm run dev
```

Open the app:

```text
http://localhost:5173
```

Backend API runs on:

```text
http://localhost:5000
```

## How To Test The Application

1. Open `http://localhost:5173`.
2. Click **New form**.
3. Enter a form title and description.
4. Add fields such as text, dropdown, checkbox, radio, and rating.
5. For dropdown, checkbox, or radio fields, add options one per line.
6. Change the design settings such as color, font, alignment, and button text.
7. Click **Save draft** to save the form without publishing.
8. Click **Publish** to make it available to users.
9. Click the preview/open form button to open the public form.
10. Fill the form as a user and submit it.
11. Return to the admin forms list.
12. Open the responses/analytics page.
13. Check the submitted response table and analytics cards.
14. Click **CSV** to download responses.

## Backend API Overview

### Form Management

```text
GET    /api/forms
POST   /api/forms
GET    /api/forms/:id
PUT    /api/forms/:id
POST   /api/forms/:id/duplicate
DELETE /api/forms/:id
```

### Public Form Submission

```text
GET  /api/public/forms/:id
POST /api/public/forms/:id/responses
```

### Responses And Analytics

```text
GET /api/responses/forms/:formId
GET /api/responses/forms/:formId/summary
GET /api/responses/forms/:formId/download
```

## Database Models

### Form

Stores the form title, description, status, fields, and theme settings.

Important fields:

- `title`
- `description`
- `status`
- `fields`
- `theme`

### Response

Stores submitted user responses for a specific form.

Important fields:

- `form`
- `answers`
- `submittedAt`
- `userAgent`
- `ipAddress`

## Build Check

To verify the frontend production build:

```bash
cd frontend
npm run build
```

To check backend syntax:

```bash
cd backend
node --check src/server.js
```

## Notes For Reviewer

This project intentionally keeps authentication simple because the assignment focuses on no-code form creation, customization, user submissions, response storage, and admin data review. The admin area is open for demonstration and testing purposes.

The project is ready for extension with login/authentication, drag-and-drop ordering, file uploads, and advanced analytics if needed.
