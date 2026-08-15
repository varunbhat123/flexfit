# FlexFit Studio 🏋️

FlexFit Studio is a gym management application for class booking, memberships, credits, waitlists, attendance, trainers, staff operations, reports, and corporate accounts.

The project uses Next.js, TypeScript, tRPC, Drizzle ORM, SQLite, and Tailwind CSS.

---

## Quick Start

### Requirements

- Node.js 20 or newer
- pnpm

Install dependencies:

pnpm install

Set up the database:

pnpm db:push
pnpm db:seed

Start the development server:

pnpm dev

The application will normally run at:

http://localhost:3000

If port 3000 is already in use, Next.js will automatically use another available port.

---

## Demo Accounts

### Admin

Email: admin@flexfit.test
Password: admin123

### Trainer

Email: arjun@flexfit.test
Password: trainer123

### Member

Email: rahul.k@example.com
Password: member123

Additional seeded member accounts are available in:

src/db/seed.ts

---

## Features

### Members

- View class schedules
- Book classes
- Use membership credits
- Join class waitlists
- Manage memberships
- View upcoming bookings
- Reschedule bookings
- Track attendance
- Purchase studio-store items

### Staff and Admin

- Manage members
- Manage classes
- Manage trainers
- Manage attendance
- Manage companies
- Manage corporate accounts
- View reports
- Manage front-desk operations

### Corporate Accounts

Companies can purchase credit pools that employees can use to book eligible studio classes.

---

## Payment Features

The application includes payment flows for memberships and studio-store purchases.

Supported payment methods include:

- UPI / QR
- Credit cards
- Debit cards
- Net banking
- Counter cash / POS

---

## Technology Stack

- Next.js 15
- React 19
- TypeScript
- tRPC
- Drizzle ORM
- SQLite
- Tailwind CSS
- Vitest
- pnpm

---

## Project Structure

src/
├── app/          # Next.js pages and routes
├── components/   # Reusable UI components
├── db/           # SQLite database and Drizzle schema
├── lib/           # Shared utilities
└── server/       # tRPC server and routers

documents/        # Project notes and documentation

---

## Available Commands

pnpm dev

Start the development server.

pnpm build

Create a production build.

pnpm lint

Run lint checks.

pnpm test

Run the test suite.

pnpm db:push

Apply the database schema.

pnpm db:seed

Seed the database with sample data.

pnpm db:reset

Delete and recreate the database.

---

## Testing

The project uses Vitest for automated testing.

Run the test suite:

pnpm test

Run TypeScript checking without creating a production build:

npx tsc --noEmit

---

## Project Objective

The goal of this project is to restructure and improve an existing gym-management application while preserving its existing behavior.

The refactoring focuses on:

- Better project structure
- Smaller and focused files
- Reusable logic
- Improved TypeScript practices
- Better component organization
- Cleaner tRPC router organization
- Maintainable and understandable code

The application should continue to provide the same core functionality after the restructuring.

---

## Documentation

The documents/ directory is used for project notes, architectural decisions, discovered issues, and refactoring documentation.

---

## Important Development Notes

If src/db/schema.ts is changed, run:

pnpm db:push

Do not run pnpm build while the development server is running.

If the database needs to be recreated during development, use:

pnpm db:reset

Note that resetting or reseeding the database replaces the existing local development data.

---

## License

This project is developed as part of a hackathon submission.
