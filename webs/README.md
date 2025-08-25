# Career Portal - Full-Stack Web Application

A comprehensive career portal with User and Admin roles, built with Next.js, Node.js, Express, and MongoDB.

## Features

### User Side
- **Landing Page**: Four large clickable cards for Jobs, Internships, Materials, and Previous Questions
- **Jobs & Internships**: Browse listings with title, description, and "View More" functionality
- **Job/Internship Details**: Full descriptions, tags, location, and "Apply Now" buttons
- **Materials**: Download PDF resources uploaded by admins
- **Previous Questions**: Expandable FAQ section with categorized Q&A

### Admin Side
- **Secure Login**: JWT-based authentication
- **Dashboard**: Overview with statistics and quick actions
- **Content Management**: Post jobs, internships, upload materials, and add questions
- **Real-time Updates**: Changes appear instantly on the user side

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express.js, MongoDB with Mongoose
- **Authentication**: JWT tokens with bcrypt password hashing
- **File Uploads**: Multer for PDF handling
- **Styling**: Tailwind CSS with custom components
- **State Management**: React hooks and local storage
- **Notifications**: React Hot Toast

## Prerequisites

- Node.js 18+ and npm
- MongoDB (local installation or MongoDB Atlas)
- Git

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd career-portal
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Set up environment variables**
   ```bash
   # In server/config.env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/career-portal
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRE=24h
   ```

4. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   
   # Or use MongoDB Atlas (cloud)
   ```

5. **Run the application**
   ```bash
   # Development mode (both frontend and backend)
   npm run dev
   
   # Or run separately:
   npm run server    # Backend only
   npm run client    # Frontend only
   ```

## Project Structure

```
career-portal/
├── client/                 # Next.js frontend
│   ├── app/               # App router pages
│   ├── components/        # React components
│   └── package.json
├── server/                # Express backend
│   ├── models/            # MongoDB schemas
│   ├── routes/            # API endpoints
│   ├── middleware/        # Auth middleware
│   ├── uploads/           # PDF storage
│   └── package.json
├── package.json           # Root package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `POST /api/auth/register` - Admin registration (protected)
- `GET /api/auth/me` - Get current admin (protected)

### Jobs
- `GET /api/jobs` - Get all active jobs
- `GET /api/jobs/:id` - Get job by ID
- `POST /api/jobs` - Create new job (protected)
- `PUT /api/jobs/:id` - Update job (protected)
- `DELETE /api/jobs/:id` - Delete job (protected)

### Internships
- `GET /api/internships` - Get all active internships
- `GET /api/internships/:id` - Get internship by ID
- `POST /api/internships` - Create new internship (protected)
- `PUT /api/internships/:id` - Update internship (protected)
- `DELETE /api/internships/:id` - Delete internship (protected)

### Materials
- `GET /api/materials` - Get all active materials
- `GET /api/materials/:id` - Get material by ID
- `POST /api/materials` - Upload new material (protected)
- `PUT /api/materials/:id` - Update material (protected)
- `DELETE /api/materials/:id` - Delete material (protected)
- `GET /api/materials/:id/download` - Download material

### Questions
- `GET /api/questions` - Get all active questions
- `GET /api/questions/:id` - Get question by ID
- `POST /api/questions` - Create new question (protected)
- `PUT /api/questions/:id` - Update question (protected)
- `DELETE /api/questions/:id` - Delete question (protected)

## Usage

### For Users
1. Visit the landing page to see all available sections
2. Click on any card to explore that section
3. Browse jobs/internships and click "View More" for details
4. Use "Apply Now" buttons to go to external application pages
5. Download study materials as needed
6. Browse and expand FAQ questions

### For Admins
1. Navigate to `/admin/login` and sign in
2. Access the dashboard with sidebar navigation
3. Use the "Post Job" section to create new job listings
4. Upload PDF materials in the "Upload Material" section
5. Add FAQ questions in the "Add Questions" section
6. Monitor statistics in the overview dashboard

## Database Schema

### Admin
- `email`, `password`, `name`, `role`, `timestamps`

### Job
- `title`, `shortDescription`, `fullDescription`, `tags`, `location`, `applyLink`, `isActive`, `postedBy`, `timestamps`

### Internship
- `title`, `shortDescription`, `fullDescription`, `tags`, `location`, `duration`, `stipend`, `applyLink`, `isActive`, `postedBy`, `timestamps`

### Material
- `title`, `shortDescription`, `fileName`, `filePath`, `fileSize`, `mimeType`, `isActive`, `uploadedBy`, `timestamps`

### Question
- `question`, `answer`, `category`, `tags`, `isActive`, `addedBy`, `timestamps`

## Security Features

- JWT-based authentication for admin routes
- Password hashing with bcrypt
- Protected API endpoints
- Input validation with express-validator
- File upload restrictions (PDF only, size limits)

## Customization

### Styling
- Modify `client/tailwind.config.js` for theme changes
- Update `client/app/globals.css` for custom styles
- Use Tailwind utility classes throughout components

### Content
- Update landing page content in `client/app/page.tsx`
- Modify form fields in admin sections
- Add new API endpoints as needed

## Deployment

### Frontend (Vercel/Netlify)
```bash
cd client
npm run build
# Deploy the .next folder
```

### Backend (Heroku/Railway)
```bash
cd server
# Set environment variables
# Deploy with your preferred platform
```

### Database
- Use MongoDB Atlas for cloud database
- Update `MONGODB_URI` in environment variables

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For questions or issues:
1. Check the FAQ section
2. Review the API documentation
3. Open an issue on GitHub

## Future Enhancements

- User registration and profiles
- Application tracking system
- Email notifications
- Advanced search and filtering
- Analytics dashboard
- Mobile app version
- Multi-language support
- Dark mode theme
- Real-time chat support
- Resume builder integration
