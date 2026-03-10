# 🚀 CollabHub - Enterprise Collaboration Platform

A modern, feature-rich real-time collaboration platform built with React, Vite, Node.js, Socket.io, and MongoDB. Designed to be integrated into other applications or used as a standalone solution.

![CollabHub](https://img.shields.io/badge/CollabHub-v1.0.0-primary)
![License](https://img.shields.io/badge/license-MIT-blue)
![Node](https://img.shields.io/badge/node-%3E%3D16-green)
![React](https://img.shields.io/badge/react-18.2-blue)

## ✨ Features

### 🔐 Authentication & Authorization
- JWT-based authentication with refresh tokens
- Role-based access control (Admin, Moderator, User)
- Email verification and password reset
- OAuth integration ready (Google, GitHub)

### 💬 Real-Time Messaging
- Direct and group conversations
- Real-time message delivery with Socket.io
- Message reactions with emojis
- Typing indicators
- Read receipts
- Message editing and deletion
- File and image attachments
- Code snippet sharing with syntax highlighting

### 📹 Video & Audio Calls
- WebRTC-powered peer-to-peer calls
- Screen sharing capability
- Call controls (mute, video toggle, end call)
- Incoming call notifications

### 📝 Collaborative Documents
- Real-time collaborative editing
- Multiple cursors and user presence
- Version history
- Comments and suggestions
- Rich text editing with Quill
- Document templates

### 📋 Project Management
- Kanban boards
- Task creation and assignment
- Sprint planning
- Progress tracking
- Task dependencies
- Custom workflows
- Time tracking

### 👥 Team Management
- Create and manage teams
- Team channels
- Member roles and permissions
- Invite system with codes
- Team analytics

### 📁 File Management
- File upload with drag & drop
- Cloud storage integration (Cloudinary)
- File versioning
- Preview for multiple file types
- Access control and sharing

### 🔔 Notifications
- Real-time in-app notifications
- Email notifications
- Push notifications (PWA)
- Notification preferences

### 🎨 Modern UI/UX
- Tailwind CSS + SCSS styling
- Dark/Light theme support
- Responsive design
- Framer Motion animations
- Glassmorphism effects
- Customizable components

### 🔌 Integration Ready
- Embeddable widget
- RESTful API
- WebSocket API
- Webhook support
- SDK for easy integration

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI Library
- **Vite** - Build Tool
- **Redux Toolkit** - State Management
- **Zustand** - Lightweight State
- **React Router** - Routing
- **TanStack Query** - Data Fetching
- **Socket.io Client** - Real-time
- **Framer Motion** - Animations
- **Tailwind CSS** - Styling
- **SCSS** - Advanced Styling
- **React Hot Toast** - Notifications
- **Formik + Yup** - Forms
- **React Quill** - Rich Text Editor

### Backend
- **Node.js** - Runtime
- **Express** - Web Framework
- **Socket.io** - WebSocket
- **Mongoose** - ODM
- **MongoDB** - Database
- **Redis** - Caching (optional)
- **JWT** - Authentication
- **Bcrypt** - Password Hashing
- **Multer** - File Upload
- **Cloudinary** - Cloud Storage
- **Winston** - Logging
- **Helmet** - Security

## 📦 Installation

### Prerequisites
- Node.js >= 16
- MongoDB >= 5
- Redis (optional)

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/collabhub.git
cd collabhub
```

### 2. Install Server Dependencies
```bash
cd server
npm install
```

### 3. Install Client Dependencies
```bash
cd ../client
npm install
```

### 4. Configure Environment Variables

**Server (.env)**
```env
NODE_ENV=development
PORT=5006
MONGODB_URI=mongodb://localhost:27017/collabhub
JWT_SECRET=your-secret-key
CLIENT_URL=http://localhost:3006
```

**Client (.env)**
```env
VITE_SERVER_URL=http://localhost:5006
VITE_WS_URL=ws://localhost:5006
```

### 5. Start Development Servers

**Terminal 1 - Server**
```bash
cd server
npm run dev
```

**Terminal 2 - Client**
```bash
cd client
npm run dev
```

### 6. Access the Application
- Frontend: http://localhost:3006
- Backend API: http://localhost:5006
- API Documentation: http://localhost:5006/api

## 📁 Project Structure

```
collabhub/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── layouts/
│   │   │   └── features/
│   │   ├── pages/
│   │   ├── store/
│   │   │   └── slices/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── utils/
│   │   └── styles/
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── socket/
│   │   ├── utils/
│   │   └── config/
│   ├── package.json
│   └── .env
└── README.md
```

## 🚀 API Endpoints

### Authentication
```
POST   /api/auth/register       - Register new user
POST   /api/auth/login          - Login user
POST   /api/auth/refresh        - Refresh access token
POST   /api/auth/logout         - Logout user
GET    /api/auth/me             - Get current user
POST   /api/auth/forgot-password - Request password reset
POST   /api/auth/reset-password  - Reset password
```

### Users
```
GET    /api/users               - Get all users
GET    /api/users/:id           - Get user by ID
PUT    /api/users/profile       - Update profile
GET    /api/users/search        - Search users
GET    /api/users/online        - Get online users
```

### Conversations
```
GET    /api/conversations       - Get conversations
POST   /api/conversations       - Create conversation
GET    /api/conversations/:id   - Get conversation
```

### Messages
```
GET    /api/messages/conversation/:id - Get messages
POST   /api/messages/send     - Send message (Socket)
PUT    /api/messages/:id      - Edit message
DELETE /api/messages/:id      - Delete message
```

### Teams
```
GET    /api/teams              - Get teams
POST   /api/teams              - Create team
GET    /api/teams/:id          - Get team
```

### Projects
```
GET    /api/projects           - Get projects
POST   /api/projects           - Create project
GET    /api/projects/:id       - Get project
```

### Tasks
```
GET    /api/tasks              - Get tasks
POST   /api/tasks              - Create task
PUT    /api/tasks/:id          - Update task
```

### Documents
```
GET    /api/documents          - Get documents
POST   /api/documents          - Create document
PUT    /api/documents/:id      - Update document
```

## 🔌 Socket.io Events

### Client → Server
```javascript
// User
socket.emit('user:online')
socket.emit('user:status:update', { status })

// Messaging
socket.emit('message:send', { conversationId, content, type })
socket.emit('message:edit', { messageId, content })
socket.emit('message:delete', { messageId })
socket.emit('message:react', { messageId, emoji })
socket.emit('typing:start', { conversationId })
socket.emit('typing:stop', { conversationId })

// Calls
socket.emit('call:initiate', { targetUserId, type })
socket.emit('call:accept', { callId })
socket.emit('call:end', { callId })

// Documents
socket.emit('document:join', { documentId })
socket.emit('document:change', { documentId, content })
socket.emit('document:save', { documentId, content })
```

### Server → Client
```javascript
socket.on('user:status', (data) => {})
socket.on('message:new', (message) => {})
socket.on('message:updated', (message) => {})
socket.on('typing:start', (data) => {})
socket.on('notification:new', (data) => {})
socket.on('call:incoming', (data) => {})
```

## 🎨 Customization

### Theme Colors
Edit `client/tailwind.config.js`:
```javascript
colors: {
  primary: { /* ... */ },
  secondary: { /* ... */ },
  accent: { /* ... */ },
}
```

### SCSS Variables
Edit `client/src/styles/variables.scss`:
```scss
$primary-color: #6366f1;
$gradient-primary: linear-gradient(135deg, #6366f1, #8b5cf6, #d946ef);
```

## 📱 PWA Support

The application supports Progressive Web App features:
- Offline support
- Add to home screen
- Push notifications

Build for production:
```bash
cd client
npm run build
```

## 🧪 Testing

```bash
# Server tests
cd server
npm test

# Client tests
cd client
npm test
```

## 📊 Performance

- Code splitting with Vite
- Lazy loading components
- Image optimization
- Caching with Redis
- Database indexing

## 🔒 Security

- JWT authentication
- Rate limiting
- Helmet security headers
- Input validation
- XSS protection
- CORS configuration
- Password hashing

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Support

- Documentation: https://docs.collabhub.com
- Discord: https://discord.gg/collabhub
- Email: support@collabhub.com

## 🙏 Acknowledgments

Built with amazing open-source libraries and tools.
