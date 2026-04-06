# Link Site - A Linktree Alternative with Analytics

A self-hosted link management platform similar to Linktree, built with Node.js, Express, and SQLite. Features include link management, analytics tracking, and Docker support.

## Features

- Create and manage multiple links with Font Awesome icons
- Beautiful, responsive public-facing page to display your links
- Customizable site title, description, and logo icon
- Click tracking and analytics
- Page view tracking
- Password-protected admin dashboard for managing links and viewing statistics
- Session-based authentication with login/logout functionality
- Font Awesome integration for professional-looking icons
- SQLite database for easy setup and portability
- Docker support for easy deployment
- No external dependencies or third-party services (except Font Awesome CDN)

## Prerequisites

- Node.js 18 or higher
- npm or yarn
- Docker (optional, for containerized deployment)

## Installation

### Method 1: Local Development

1. Clone the repository and navigate to the project directory

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
   - Copy `.env` file and update as needed
   - Default port is 3000
   - Default admin password is "admin123" (change this!)

4. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

5. Access the application:
   - Public page: http://localhost:3000
   - Admin login: http://localhost:3000/login
   - Admin dashboard: http://localhost:3000/admin (requires login)

### Method 2: Docker Deployment

1. Build and run with Docker Compose:
```bash
docker-compose up -d
```

2. The application will be available at:
   - Public page: http://localhost:3000
   - Admin dashboard: http://localhost:3000/admin

3. To stop the container:
```bash
docker-compose down
```

4. To view logs:
```bash
docker-compose logs -f
```

## Project Structure

```
link-site/
├── server.js              # Main Express application
├── database.js            # SQLite database configuration and helpers
├── auth.js                # Authentication middleware and handlers
├── routes/
│   ├── links.js          # Link management API endpoints
│   ├── analytics.js      # Analytics API endpoints
│   └── settings.js       # Site settings API endpoints
├── public/
│   ├── index.html        # Public-facing link page
│   ├── login.html        # Admin login page
│   └── admin.html        # Admin dashboard
├── data/                 # SQLite database storage (created automatically)
├── .env                  # Environment configuration
├── Dockerfile            # Docker image configuration
├── docker-compose.yml    # Docker Compose configuration
└── package.json          # Node.js dependencies
```

## API Endpoints

### Links

- `GET /api/links` - Get all active links (public)
- `GET /api/links/admin` - Get all links including inactive (admin)
- `GET /api/links/:id` - Get a single link
- `POST /api/links` - Create a new link
- `PUT /api/links/:id` - Update a link
- `DELETE /api/links/:id` - Delete a link
- `GET /api/links/:id/click` - Track click and redirect

### Analytics

- `POST /api/analytics/pageview` - Track page view (public)
- `GET /api/analytics/stats` - Get overall statistics (protected)
- `GET /api/analytics/links` - Get click statistics per link (protected)
- `GET /api/analytics/timeline` - Get clicks over time (protected)
- `GET /api/analytics/recent` - Get recent clicks (protected)
- `GET /api/analytics/links/:id` - Get analytics for a specific link (protected)

### Settings

- `GET /api/settings` - Get site settings (public)
- `PUT /api/settings` - Update site settings (protected)

### Authentication

- `POST /api/auth/login` - Login with password
- `POST /api/auth/logout` - Logout current session
- `GET /api/auth/status` - Check authentication status

**Note:** All admin endpoints (marked as "protected") require authentication via session cookies.

## Usage

### Authentication

1. Navigate to http://localhost:3000/login
2. Enter the admin password (default: "admin123")
3. Click "Sign In"
4. You will be redirected to the admin dashboard
5. Use the "Logout" button in the header to end your session

### Adding Links

1. Login at http://localhost:3000/login if not already authenticated
2. Go to http://localhost:3000/admin (or you'll be redirected after login)
3. Click "Add New Link"
3. Fill in the details:
   - **Title**: Display name for the link
   - **URL**: Destination URL (must start with http:// or https://)
   - **Icon**: Optional Font Awesome icon classes (e.g., "fas fa-envelope", "fab fa-github", "fas fa-globe")
     - Browse available icons at https://fontawesome.com/icons
   - **Position**: Display order (lower numbers appear first)
   - **Status**: Active or Inactive
4. Click "Save Link"

### Customizing Site Settings

1. In the admin dashboard, find the "Site Settings" section at the top
2. You can customize:
   - **Site Title**: The main heading displayed on your public page
   - **Site Description**: The subtitle text below the title
   - **Logo Type**: Choose between Font Awesome icon or custom image
     - **Font Awesome Icon**: Use icon classes (e.g., "fas fa-star", "fas fa-user", "fab fa-github")
     - **Image URL**: Use a direct link to your logo image (e.g., "https://example.com/logo.png")
3. Click "Save Settings" to apply changes
4. Changes appear immediately on the public page

### Managing Links

- **Edit**: Click the "Edit" button next to any link
- **Delete**: Click the "Delete" button (confirmation required)
- **View Analytics**: Check the "Link Statistics" section for click data

### Viewing Analytics

The admin dashboard displays:
- Total clicks across all links
- Total page views
- Number of active links
- Clicks today
- Per-link statistics with click counts
- Last clicked timestamp for each link

## Environment Variables

Configure these in the `.env` file:

```env
PORT=3000                                                      # Server port
NODE_ENV=development                                           # Environment (development/production)
ADMIN_PASSWORD=admin123                                        # Admin password for login (CHANGE THIS!)
SESSION_SECRET=change-this-to-a-random-secret-key-in-production # Secret key for session encryption
```

## Database

The application uses SQLite for data storage. The database file is created automatically at `data/links.db`.

### Tables

- **links**: Stores link information
- **analytics**: Tracks individual link clicks
- **page_views**: Tracks visits to the main page
- **settings**: Stores site configuration (title, description, logo)

## Docker Configuration

### Building the Image

```bash
docker build -t link-site .
```

### Running the Container

```bash
docker run -d -p 3000:3000 -v $(pwd)/data:/app/data link-site
```

### Using Docker Compose

The `docker-compose.yml` file provides:
- Automatic container restart
- Volume mounting for database persistence
- Environment variable configuration
- Port mapping

## Security Considerations

1. **Change the default admin password** in the `.env` file (default is "admin123")
2. **Change the SESSION_SECRET** to a random string in production
3. All admin endpoints are protected with session-based authentication
4. Use HTTPS in production to secure login credentials and session cookies
5. Set appropriate CORS policies for production
6. Session cookies are httpOnly and secure in production mode
7. Regularly backup the `data/links.db` file

## Customization

### Styling

- Edit `public/index.html` to customize the public page design
- Edit `public/admin.html` to customize the admin dashboard
- Both files contain inline CSS for easy modification

### Database Location

Change the database path in `database.js`:
```javascript
const DB_PATH = path.join(__dirname, 'data', 'links.db');
```

## Troubleshooting

### Port Already in Use

If port 3000 is already in use, change the `PORT` in `.env` file or use:
```bash
PORT=8080 npm start
```

### Database Errors

If you encounter database errors:
1. Stop the server
2. Delete the `data/links.db` file
3. Restart the server (database will be recreated)

### Docker Issues

If the Docker container fails to start:
1. Check logs: `docker-compose logs`
2. Ensure port 3000 is not in use on the host
3. Verify the data directory has write permissions

## License

ISC

## Contributing

Feel free to submit issues and enhancement requests!
