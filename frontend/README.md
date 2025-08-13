# API Builder Platform - Frontend

A modern, responsive frontend for the API Builder Platform built with React, Vite, and Tailwind CSS.

## ✨ Features

- **Modern SaaS Interface** - Clean, professional design with dark/light theme support
- **Responsive Design** - Works perfectly on desktop, tablet, and mobile devices
- **Multi-tenant Support** - Switch between tenants and projects seamlessly
- **Real-time Dashboard** - Live analytics and performance metrics
- **Visual API Management** - Intuitive interface for managing APIs
- **Secure Authentication** - JWT-based authentication with auto-refresh
- **Component Library** - Built with Shadcn UI and Material-UI components

## 🚀 Tech Stack

- **React 19** - Latest React with hooks and concurrent features
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **Shadcn UI** - Modern, accessible component library
- **Material-UI** - Comprehensive React component library
- **React Router** - Client-side routing
- **React Query** - Server state management
- **Axios** - HTTP client for API calls
- **Lucide React** - Beautiful icons

## 🛠️ Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Build for production**:
   ```bash
   npm run build
   ```

## 🔧 Configuration

### Backend API Endpoints

Update the API base URLs in `src/lib/utils.js`:

```javascript
export const API_BASE_URLS = {
  auth: 'http://localhost:8080',      // Auth Service
  api: 'http://localhost:4002',       // API Service  
  analytics: 'http://localhost:4003'  // Analytics Service
}
```

### Environment Variables

Create a `.env` file for environment-specific configuration:

```bash
VITE_AUTH_API_URL=http://localhost:8080
VITE_API_SERVICE_URL=http://localhost:4002
VITE_ANALYTICS_API_URL=http://localhost:4003
```

## 📱 Pages & Features

### Authentication
- **Login Page** - Secure user authentication
- **Signup Page** - User registration with validation
- **Auto-logout** - Automatic logout on token expiration

### Dashboard
- **Overview Cards** - Key metrics and statistics
- **Recent APIs** - Latest API definitions
- **Quick Actions** - Common tasks and shortcuts
- **Performance Metrics** - Real-time analytics

### API Management
- **API List** - View all APIs with filtering and search
- **API Builder** - Visual interface for creating APIs (coming soon)
- **API Testing** - Test APIs before publishing (coming soon)
- **Version Control** - API versioning and publishing

### Tenant Management
- **Multi-tenant Support** - Switch between organizations
- **Project Management** - Organize APIs within projects
- **Team Collaboration** - Role-based access control
- **Settings** - Configure tenant and project settings

### Additional Features
- **Database Connections** - Manage MongoDB connections
- **API Keys** - Generate and manage API access keys
- **Webhooks** - Configure webhook endpoints
- **Analytics** - Detailed performance metrics
- **Team Management** - User roles and permissions

## 🎨 Design System

### Colors
- **Primary**: Blue tones for main actions
- **Secondary**: Gray tones for secondary actions
- **Success**: Green for positive states
- **Warning**: Yellow for cautionary states
- **Error**: Red for error states

### Components
- **Cards** - Information containers
- **Buttons** - Various sizes and styles
- **Inputs** - Form controls with validation
- **Badges** - Status indicators
- **Tables** - Data display with sorting

### Layout
- **Responsive Sidebar** - Collapsible navigation
- **Header** - Context switchers and user menu
- **Main Content** - Flexible content area
- **Mobile Support** - Touch-friendly interface

## 📁 Project Structure

```
src/
├── components/
│   ├── ui/              # Reusable UI components
│   └── layout/          # Layout components
├── pages/               # Page components
├── context/             # React context providers
├── hooks/               # Custom React hooks
├── lib/                 # Utility functions and API calls
├── App.jsx              # Main app component
└── main.jsx             # App entry point
```

## 🔐 Security Features

- **JWT Authentication** - Secure token-based auth
- **Auto-refresh** - Automatic token renewal
- **Route Protection** - Protected routes for authenticated users
- **XSS Prevention** - Input sanitization
- **CORS Handling** - Proper CORS configuration

## 📈 Performance

- **Code Splitting** - Lazy loading for better performance
- **Tree Shaking** - Remove unused code
- **Image Optimization** - Optimized assets
- **Caching** - Intelligent API response caching
- **Bundle Analysis** - Monitor bundle size

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Deploy to Vercel/Netlify
1. Connect your repository
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Add environment variables

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the documentation
- Create an issue
- Contact the development team

---

Built with ❤️ using React, Vite, and modern web technologies.