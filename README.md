#  CRM Platform

## Overview
It is a full-stack CRM and business management web application designed to streamline operations for small and medium businesses. The platform provides comprehensive tools for lead management, client relationship tracking, project workflows, invoicing, and team collaboration through intuitive, role-based dashboards and real-time business analytics.

This project demonstrates production-level full-stack development covering modern frontend architecture, scalable backend APIs, secure authentication, PostgreSQL database optimization, and seamless deployment workflows.

---

## Tech Stack

### Frontend
- React.js + TypeScript  
- Vite (build tool)  
- Tailwind CSS  
- shadcn/ui components  
- React Query (data fetching)  

---

### Backend
- Node.js + Express.js  
- TypeScript  
- JWT Authentication  
- Zod (schema validation)  
- CORS  

---

### Database
- PostgreSQL  
- Prisma ORM  
- Database migrations  

---

## Core Functionality

### Secure Authentication & Authorization
- JWT-based protected routes  
- Role-based access (Admin, Manager, Team)  
- Password hashing with bcrypt  
- Refresh token implementation  

---

### Lead Management
- Multi-stage sales pipeline (Kanban view)  
- Lead capture from multiple sources  
- Automated follow-up workflows  
- Lead scoring and assignment rules  
- Conversion analytics  

---

### Client 360° Relationship View
- Complete client profiles  
- Interaction history timeline  
- Custom fields and segmentation  
- Link projects, invoices, communications  

---

### Project & Task Management
- Task assignment and deadlines  
- Progress tracking with status updates  
- Team workload balancing  
- Time tracking for billable hours  

---

### Invoicing & Billing
- Professional PDF invoice generation  
- Recurring billing setup  
- Payment status tracking  
- Revenue reports and forecasts  

---

### Business Analytics
- Real-time dashboard metrics  
- Revenue trends and forecasts  
- Team performance tracking  
- Lead conversion analytics  

---

### Team Collaboration
- Real-time notifications  
- In-app comments and mentions  
- Activity feeds  
- Role-based permissions  

---

### Development & Tooling
- Pre-commit hooks with Husky and lint-staged  
- ESLint + Prettier code formatting  
- End-to-end type checking across FE/BE  
- API documentation with Swagger/OpenAPI  

---

## Installation
To set up the project locally, follow these steps:

### Clone the repository

git clone https://github.com/Sandhiya1937/Red_Angle.git
cd Red_Angle
cd backend
npm install
cp .env.example .env
cd ../frontend
npm install

### Create database
createdb red_angle_dev

### Run migrations
npm run db:migrate

### Backend (separate terminal)
cd backend
npm run dev

### Frontend (separate terminal)
cd frontend
npm run dev

Frontend: http://localhost:3000

Backend API: http://localhost:5000

### Future Enhancements

- Advanced analytics with data visualization

- Email automation and notification system

- Invoice export (PDF/Excel)

- Mobile app (React Native)

- Advanced role-based permissions

- Integration with payment gateways

- Calendar and scheduling module

- Pre production module

---

### Hashtags

#FullStackDevelopment #ReactJS #NodeJS #PostgreSQL #TypeScript #CRM #BusinessManagement #TailwindCSS #SaaS


