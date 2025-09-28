# VisionWell Backend API

A comprehensive Node.js/Express backend for the VisionWell Employee Wellness Monitoring System.

## Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **User Management**: Complete user CRUD operations with profile management
- **Wellness Tracking**: Mood tracking, health metrics, and wellness activities
- **HR Analytics**: Comprehensive dashboard with employee wellness insights
- **System Administration**: Admin panel with system configuration and user management
- **Data Validation**: Robust input validation and sanitization
- **Security**: Rate limiting, CORS, helmet security headers, and password hashing
- **Logging**: Comprehensive system logging for audit trails

## Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator
- **Security**: bcryptjs, helmet, cors, express-rate-limit
- **Logging**: morgan, winston
- **Environment**: dotenv

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## Installation

1. **Clone the repository** (if applicable)
2. **Navigate to the backend directory**:
   ```bash
   cd backend
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Set up environment variables**:
   Copy the `.env.example` file to `.env` and configure the following:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/visionwell
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRE=7d
   BCRYPT_ROUNDS=12
   RATE_LIMIT_WINDOW=15
   RATE_LIMIT_MAX=100
   ```

5. **Start the development server**:
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `GET /api/auth/verify-token` - Verify JWT token

### User Management
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/password` - Change password
- `GET /api/users` - Get all users (HR/Admin only)
- `PUT /api/users/:id/status` - Update user status (Admin only)
- `DELETE /api/users/:id` - Delete user (Admin only)

### Wellness Data
- `POST /api/wellness/mood` - Record mood entry
- `GET /api/wellness/mood` - Get mood history
- `POST /api/wellness/activity` - Record wellness activity
- `GET /api/wellness/activities` - Get wellness activities
- `POST /api/wellness/health-metric` - Record health metric
- `GET /api/wellness/health-metrics` - Get health metrics
- `GET /api/wellness/dashboard` - Get wellness dashboard data

### HR Analytics
- `GET /api/analytics/dashboard` - Get HR dashboard overview
- `GET /api/analytics/wellness-trends` - Get wellness trends
- `GET /api/analytics/employee-metrics` - Get employee performance metrics
- `GET /api/analytics/departments` - Get department analytics
- `GET /api/analytics/program-effectiveness` - Get program effectiveness
- `GET /api/analytics/export-report` - Export wellness report

### System Administration
- `GET /api/admin/dashboard` - Get system dashboard
- `GET /api/admin/logs` - Get system logs
- `GET /api/admin/config` - Get system configuration
- `PUT /api/admin/config/:id` - Update configuration
- `POST /api/admin/backup` - Create system backup
- `GET /api/admin/backups` - Get backup list
- `GET /api/admin/users` - Get all users for management
- `PUT /api/admin/users/:id/status` - Update user status
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/departments` - Get departments
- `POST /api/admin/departments` - Create department

## Testing

### Using the Test Script

1. **Ensure MongoDB is running** and the backend server is started
2. **Run the database seeder**:
   ```bash
   node seedDatabase.js
   ```

This will:
- Clear existing data
- Create sample departments
- Create test users (admin, hr, and employees)
- Generate wellness data (moods, activities, health metrics)
- Create system logs and configurations
- Test all API endpoints

### Test User Credentials

| Email | Password | Role |
|-------|----------|------|
| john.doe@company.com | Admin@123 | admin |
| jane.smith@company.com | Hr@123456 | hr |
| mike.johnson@company.com | Employee@123 | employee |
| sarah.williams@company.com | Employee@123 | employee |
| david.brown@company.com | Employee@123 | employee |
| lisa.davis@company.com | Employee@123 | employee |

### Manual Testing with cURL

**Login**:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john.doe@company.com","password":"Admin@123"}'
```

**Get Profile** (replace TOKEN):
```bash
curl -X GET http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Database Models

### User Model
- Personal information (name, email, phone)
- Authentication (password, role, status)
- Employment details (employeeId, department, jobTitle)
- Wellness tracking (wellnessScore, streakDays)
- System tracking (lastLogin, createdAt, updatedAt)

### Wellness Models
- **Mood**: User mood entries with stress levels and notes
- **HealthMetric**: Physical health metrics (sleep, exercise, heart rate, etc.)
- **WellnessActivity**: User wellness activities and participation

### Analytics Models
- **Achievement**: System achievements and badges
- **UserAchievement**: User achievement progress
- **WellnessTip**: Automated wellness recommendations
- **Notification**: System notifications for users

### Admin Models
- **SystemLog**: Comprehensive system activity logging
- **SystemConfig**: System configuration settings
- **Backup**: System backup records
- **Department**: Organizational department management

## Security Features

- **Password Security**: bcrypt hashing with configurable rounds
- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: Request rate limiting to prevent abuse
- **Input Validation**: Comprehensive input validation and sanitization
- **CORS**: Configured for cross-origin resource sharing
- **Security Headers**: Helmet.js for security headers
- **Role-Based Access**: Granular permission system

## Error Handling

The API implements comprehensive error handling:
- **Validation Errors**: Detailed validation error messages
- **Database Errors**: Proper MongoDB error handling
- **Authentication Errors**: Clear authentication failure messages
- **Server Errors**: Graceful server error responses
- **Rate Limiting**: Appropriate rate limit responses

## Environment Configuration

### Development
```bash
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/visionwell-dev
JWT_SECRET=dev-secret-key
```

### Production
```bash
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://your-production-db/visionwell
JWT_SECRET=your-super-secure-production-secret
```

## Deployment

1. **Build for production**:
   ```bash
   npm run build
   ```

2. **Start production server**:
   ```bash
   npm start
   ```

3. **Using PM2 (recommended)**:
   ```bash
   npm install -g pm2
   pm2 start server.js --name visionwell-backend
   ```

## API Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": [
    {
      "field": "fieldName",
      "message": "Validation error message",
      "value": "submitted value"
    }
  ]
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team or create an issue in the repository.