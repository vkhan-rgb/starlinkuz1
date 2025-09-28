# STARLINK Satellite Internet Service - Replit Project

## Overview
A comprehensive full-stack satellite internet service application built with React, Express, and TypeScript. This Russian-language platform provides satellite internet connectivity solutions similar to Starlink, featuring user registration, review systems, payment processing, and administrative capabilities.

## Project Architecture

### Frontend (React + Vite)
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite with HMR support
- **UI Framework**: Tailwind CSS + shadcn/ui components
- **Routing**: Wouter for client-side navigation
- **State Management**: TanStack Query for API state
- **Forms**: React Hook Form with Zod validation

### Backend (Express + Node.js)
- **Runtime**: Node.js with tsx for TypeScript execution
- **Framework**: Express.js with session management
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Session-based with bcrypt password hashing
- **Validation**: Zod schemas for request validation

### Database Schema
- **Users**: Authentication, roles (user/admin/moderator), balance tracking
- **Products**: Satellite internet service offerings
- **Reviews**: Customer reviews with automatic moderation system
- **Transactions**: Payment processing and balance management
- **Documents**: Company legal documents and agreements
- **License Agreements**: Terms acceptance tracking
- **Translations**: Multi-language content support
- **Balance Transactions**: Financial ledger for audit trail

## Key Features

### User Management
- Registration/login with email or phone
- Session-based authentication
- Role-based access control (user/admin/moderator)
- User balance and transaction history

### Review System
- Customer review submission and display
- Automatic moderation with scoring system
- Admin review approval/rejection workflow
- Spam and profanity detection

### Payment System
- Balance top-up with receipt upload
- Transaction verification by admins
- Comprehensive balance tracking
- Financial audit trail

### Content Management
- Multi-language support (Russian primary)
- Company document management
- License agreement tracking
- Translation system for internationalization

### Admin Dashboard
- User management
- Transaction approval/rejection
- Review moderation
- Document and license management

## Development Setup

### Current Configuration
- **Port**: 5000 (frontend and backend on same port)
- **Host**: 0.0.0.0 (configured for Replit proxy)
- **Proxy Settings**: `allowedHosts: true` enabled for Replit compatibility
- **Session Secret**: Uses environment variable or dev default
- **Database**: PostgreSQL (configured for Replit environment)

### Scripts
- `npm run dev`: Start development server with HMR
- `npm run build`: Build for production
- `npm run start`: Start production server
- `npm run check`: TypeScript type checking
- `npm run db:push`: Push database schema changes

### Deployment
- **Target**: Autoscale deployment (stateless web app)
- **Build**: `npm run build`
- **Start**: `npm run start`
- **Environment**: Production-ready with security headers

## Recent Changes (Setup for Replit)

### ✅ Completed Setup Tasks
1. **Dependencies**: All packages installed and verified
2. **Development Server**: Successfully running on port 5000
3. **Proxy Configuration**: Enabled `allowedHosts: true` for Replit compatibility
4. **Host Configuration**: Server bound to 0.0.0.0:5000 as required
5. **Workflow Setup**: Configured "Start application" workflow
6. **Deployment Configuration**: Set up autoscale deployment
7. **Project Structure**: Verified and documented architecture

### Application Status
- ✅ Server running successfully on port 5000
- ✅ Frontend loading with proper Russian localization
- ✅ Vite HMR connected and working
- ✅ React DevTools integration available
- ✅ API routes configured and accessible
- ✅ Database schema defined and ready
- ✅ Session management configured
- ✅ Security middleware in place

## User Preferences
- Language: Russian (primary interface)
- Theme: Dark theme satellite/tech aesthetic
- Technology Stack: Modern full-stack JavaScript
- Database: PostgreSQL preferred
- Authentication: Session-based with secure cookies

## Next Steps for Development
1. Initialize database with schema push
2. Create admin user for testing
3. Add sample products and content
4. Test review and payment workflows
5. Implement file upload for receipts
6. Add email notifications
7. Implement WebSocket for real-time updates
8. Add analytics and monitoring

## Security Features
- CSRF protection via SameSite cookies
- Password hashing with bcrypt
- Session security with httpOnly cookies
- Input validation with Zod schemas
- SQL injection prevention via Drizzle ORM
- XSS protection through proper escaping
- Admin role separation and middleware

---
*Last Updated: September 28, 2025*
*Status: Ready for development in Replit environment*