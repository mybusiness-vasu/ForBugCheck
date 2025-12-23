# Smart Small Finance Loan Manager 💰

A comprehensive microfinance loan management system built with modern web technologies. Designed for small finance businesses, microfinance institutions, and lending organizations to efficiently manage borrowers, loans, collections, and reporting.

[![React](https://img.shields.io/badge/React-18.3-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC.svg)](https://tailwindcss.com/)

## 🚀 Key Features

### 📊 Dashboard & Analytics
- **Real-time Statistics**: Live tiles showing total borrowers, active loans, disbursed amounts, and collections
- **Today's Collection Tracking**: Monitor daily collection performance
- **Unrealized Money Monitoring**: Track collections pending realization
- **Unrecoverable Loans Tracking**: Separate tracking for loans marked as unrecoverable
- **Collection Rate Analytics**: Visual representation of repayment performance
- **Pending EMI Overview**: Quick view of outstanding installments

### 👥 Borrower Management
- **Complete Borrower Profiles**: Store detailed information including personal details, contact info, government IDs (Aadhaar, PAN)
- **Borrower Status Management**: Track borrower lifecycle with statuses:
  - Active
  - Deceased
  - Missing or Absconded
  - Other (Inactive)
- **Automatic Loan Foreclosure**: When a borrower is marked as deceased/missing, all active loans are automatically foreclosed
- **Visual Status Indicators**: Red-highlighted names and badges for inactive borrowers
- **Protection Against Deletion**: Prevents deletion of borrowers with active loans
- **Search & Filter**: Quick search by name, phone, or borrower code
- **Audit Trail**: Track creation date and created by information

### 💳 Loan Management
- **Flexible Loan Types**: Create custom loan products with:
  - Configurable interest rates
  - Multiple repayment frequencies (Daily/Weekly/Monthly)
  - Tenure ranges and amount limits
  - Processing fee configuration
- **Smart Loan Calculator**: Real-time EMI calculation with:
  - Principal amount
  - Interest breakdown
  - Processing fees
  - Net disbursed amount
  - Total repayable amount
- **Comprehensive Loan Tracking**:
  - Loan status management (Active/Closed/Overdue/Defaulted/Unrecoverable)
  - Repayment progress visualization
  - Remaining balance tracking
  - Collection history
- **Foreclosure Management**:
  - Full payment foreclosure
  - Automatic foreclosure for deceased/missing borrowers
  - Foreclosure remarks and date tracking
- **Agent Assignment**: Assign collection agents to loans for better accountability
- **Loan Protection**: Prevents loan issuance to inactive borrowers with validation
- **Repayment Schedule**: Detailed EMI schedule with dates and amounts

### 💵 Collection Management
- **Multiple Payment Modes**:
  - Cash
  - UPI
  - Bank Transfer
  - Cheque
- **Flexible Collection Recording**:
  - Record partial payments
  - Handle advance payments
  - Track payment realization dates
- **Customizable Repayment Methods**:
  - Define custom payment methods
  - Configure realization periods for different payment modes
  - Track bank details for transfers
- **Agent-wise Collections**: Associate collections with specific agents
- **Today's Collection Dashboard**: Real-time view of daily collections
- **Unrealized Payments Tracking**: Monitor pending realizations

### 📈 Advanced Reporting
- **Borrower Summary Report**: Complete list of all registered borrowers
- **Loan Portfolio Report**: Detailed breakdown of all loans with date filtering
- **Collection Report**: Comprehensive collection history with agent details
- **Collection Rate Analysis**: Performance metrics and repayment rates
- **Outstanding Dues Report**: Pending installments and overdue tracking
- **Agent Performance Report**: Collection performance by individual agents
- **Date Range Filtering**: Customizable reporting periods
- **Export Capabilities**: CSV export for all reports
- **Print-Ready Formats**: Professional printable reports

### 👨‍💼 Staff & Agent Management
- **Role-based Access**: Separate roles for Admin, Staff, and Collection Agents
- **Agent Performance Tracking**:
  - Number of assigned loans
  - Total collection amount
  - Collection efficiency metrics
- **Staff Directory**: Manage employee information and status
- **Active/Inactive Status**: Control user access and visibility

### 🔒 Data Integrity & Validation
- **Borrower Lifecycle Protection**: 
  - Prevents deletion of borrowers with active loans
  - Validates borrower status before loan creation
  - Warning alerts for status changes
- **Automatic Loan Updates**: When borrower status changes, all related loans are updated accordingly
- **Status Propagation**: Foreclosure information automatically replicates from borrower to loans
- **Data Consistency**: Maintains referential integrity across all entities
- **Real-time Calculations**: Automatic EMI and balance calculations

### 🎨 User Interface
- **Modern & Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Dark Mode Ready**: Eye-friendly interface with theme support
- **Intuitive Navigation**: Clean sidebar navigation with clear categorization
- **Data Tables**: Sortable, searchable, and paginated data tables
- **Modal Dialogs**: User-friendly forms for data entry and viewing
- **Toast Notifications**: Real-time feedback for all actions
- **Status Badges**: Color-coded visual indicators for statuses
- **Progress Bars**: Visual representation of loan repayment progress
- **Alert System**: Warning messages for critical actions

## 🛠️ Technology Stack

### Frontend
- **React 18.3**: Modern React with hooks and functional components
- **TypeScript 5.6**: Type-safe development with full IntelliSense
- **Vite 6.0**: Lightning-fast build tool and dev server
- **Tailwind CSS 3.4**: Utility-first CSS framework
- **shadcn/ui**: High-quality, accessible component library
- **React Router**: Client-side routing and navigation
- **Lucide Icons**: Beautiful, consistent icon set
- **date-fns**: Modern date utility library

### State Management
- **React Context API**: Global state management for borrowers, loans, and collections
- **Local Storage**: Persistent data storage in browser

### Code Quality
- **ESLint**: Code linting and style enforcement
- **TypeScript**: Static type checking
- **Component Architecture**: Modular, reusable components

## 📦 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn package manager

### Installation

```sh
# Clone the repository
git clone <YOUR_GIT_URL>

# Navigate to project directory
cd microfinance-app

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

### Building for Production

```sh
# Build the application
npm run build

# Preview production build
npm run preview
```

## 📁 Project Structure

```
microfinance-app/
│
├── frontend/                     # 🎨 FRONTEND (React/TypeScript)
│   ├── components/               # Reusable UI components
│   │   ├── common/               # Shared components (DataTable, PageHeader)
│   │   ├── dashboard/            # Dashboard-specific components
│   │   ├── layout/               # Layout components (Sidebar, Header)
│   │   └── ui/                   # shadcn/ui components
│   ├── contexts/                 # React Context providers
│   │   ├── AuthContext.tsx       # Authentication state
│   │   └── DataContext.tsx       # Application data state
│   ├── hooks/                    # Custom React hooks
│   ├── lib/                      # Utilities and API client
│   │   ├── api.ts                # Axios API configuration
│   │   └── utils.ts              # Helper functions
│   ├── pages/                    # Page components
│   └── types/                    # TypeScript type definitions
│
├── backend/                      # 🔧 BACKEND (Express.js)
│   ├── index.js                  # Server entry point
│   ├── routes.js                 # API route definitions
│   ├── db.js                     # Database connection
│   ├── middleware.js             # Express middleware
│   └── utils/                    # Backend utilities
│       ├── responses.js          # Standardized API responses
│       └── validation.js         # Input validation
│
├── tests/                        # 🧪 TESTS
│   ├── backend/                  # Backend tests
│   │   ├── unit/                 # Unit tests (no server needed)
│   │   │   ├── emi-calculator.test.js
│   │   │   └── validation.test.js
│   │   └── integration/          # API tests (needs server)
│   │       └── comprehensive-api-tests.js
│   ├── frontend/                 # Frontend tests
│   │   ├── unit/                 # Component tests
│   │   └── integration/          # Page flow tests
│   └── e2e/                      # End-to-end tests
│       └── complete-workflows.test.js
│
├── migrations/                   # Database migrations
├── public/                       # Static assets
│
├── init.sql                      # Database initialization
├── docker-compose.yml            # Docker configuration
├── Dockerfile                    # Container build
├── package.json                  # Dependencies & scripts
├── vite.config.ts               # Vite configuration
└── tailwind.config.ts           # Tailwind CSS configuration
```

## 🧪 Testing

### Test Commands

```sh
# Run all tests
npm test

# Backend tests only (no UI changes? run this)
npm run test:backend

# Backend unit tests (fast, no server needed)
npm run test:backend:unit

# Backend API tests (needs running server)
npm run test:backend:api

# Frontend tests
npm run test:frontend

# E2E tests (full workflow)
npm run test:e2e
```

### PowerShell Test Runner

```powershell
# Run all tests
.\run-tests.ps1

# Run specific test category
.\run-tests.ps1 backend    # Backend only
.\run-tests.ps1 unit       # Unit tests (fast)
.\run-tests.ps1 api        # API tests
.\run-tests.ps1 e2e        # E2E tests
```

See [tests/README.md](tests/README.md) for detailed testing documentation.

## 🐳 Docker Deployment

This project includes full Docker support for containerized deployment.

### Building the Docker Image

```sh
# Build the Docker image
docker build -t lending-v2:latest .

# Or build with a specific tag
docker build -t mybusiness-vasu/lending-v2:v1.0.0 .
```

### Running the Docker Container

```sh
# Run the container on port 80
docker run -d -p 80:80 --name lending-v2-app lending-v2:latest

# Or run on a different port (e.g., 8080)
docker run -d -p 8080:80 --name lending-v2-app lending-v2:latest

# View running containers
docker ps

# View container logs
docker logs lending-v2-app

# Stop the container
docker stop lending-v2-app

# Remove the container
docker rm lending-v2-app
```

The application will be accessible at `http://localhost` (or `http://localhost:8080` if using port 8080).

### Docker Hub Integration

#### Pushing to Docker Hub

```sh
# Login to Docker Hub
docker login

# Tag your image with your Docker Hub username
docker tag lending-v2:latest mybusiness-vasu/lending-v2:latest

# Push to Docker Hub
docker push mybusiness-vasu/lending-v2:latest

# Push with multiple tags
docker tag lending-v2:latest mybusiness-vasu/lending-v2:v1.0.0
docker push mybusiness-vasu/lending-v2:v1.0.0
```

#### Pulling and Running from Docker Hub

```sh
# Pull the latest image from Docker Hub
docker pull mybusiness-vasu/lending-v2:latest

# Run the pulled image
docker run -d -p 80:80 --name lending-v2-app mybusiness-vasu/lending-v2:latest
```

### Automated CI/CD with GitHub Actions

This repository includes a GitHub Actions workflow that automatically builds and pushes Docker images to Docker Hub when:
- Code is pushed to the `main` branch
- A new tag is created (e.g., `v1.0.0`)
- Manually triggered via workflow dispatch

**Setup Instructions:**

1. Go to your repository's Settings → Secrets and variables → Actions
2. Add the following secrets:
   - `DOCKER_USERNAME`: Your Docker Hub username
   - `DOCKER_PASSWORD`: Your Docker Hub password or access token

The workflow automatically:
- Builds multi-platform images (amd64 and arm64)
- Tags images appropriately (latest, version tags, branch names)
- Pushes to Docker Hub
- Updates the Docker Hub repository description

## 📁 Project Structure

```
Lending-V2-main/
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── common/       # Shared components (DataTable, etc.)
│   │   ├── dashboard/    # Dashboard-specific components
│   │   ├── layout/       # Layout components (Sidebar, PageHeader)
│   │   └── ui/           # shadcn/ui components
│   ├── contexts/         # React Context for state management
│   │   ├── AuthContext.tsx
│   │   └── DataContext.tsx
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utility functions
│   ├── pages/            # Application pages/routes
│   │   ├── Dashboard.tsx
│   │   ├── Borrowers.tsx
│   │   ├── Loans.tsx
│   │   ├── Collections.tsx
│   │   ├── Reports.tsx
│   │   └── ...
│   ├── types/            # TypeScript type definitions
│   ├── App.tsx           # Main application component
│   └── main.tsx          # Application entry point
├── public/               # Static assets
├── Dockerfile           # Docker configuration
├── docker-compose.yml   # Docker Compose configuration
├── nginx.conf           # Nginx configuration for production
└── package.json         # Dependencies and scripts
```

## 🎯 Key Business Workflows

### 1. Onboarding a New Borrower
1. Navigate to Borrowers page
2. Click "Add Borrower"
3. Fill in personal details, contact information, and government IDs
4. Set status as "Active"
5. Save borrower profile

### 2. Creating a New Loan
1. Navigate to Loans page
2. Click "New Loan"
3. Select active borrower from dropdown
4. Choose loan type (automatically calculates EMI)
5. Enter principal amount and tenure
6. Review calculations in the calculator panel
7. Assign collection agent
8. Create loan

### 3. Recording Collections
1. Navigate to Collections page
2. Click "New Collection"
3. Select loan from dropdown
4. Enter collection date and amount
5. Choose payment mode
6. Select repayment method (for realization tracking)
7. Assign collecting agent
8. Record collection

### 4. Managing Borrower Lifecycle
1. Open borrower's edit dialog
2. Change status to "Deceased" or "Missing or Absconded"
3. Add status remarks
4. System automatically:
   - Marks all active loans as "Unrecoverable"
   - Updates dashboard statistics
   - Prevents new loan creation
   - Highlights borrower in red in listings

### 5. Loan Foreclosure
1. Navigate to Loans page
2. Select loan to foreclose
3. Click "Fore Close" button
4. Enter foreclosure details and remarks
5. System updates loan status and balances

### 6. Generating Reports
1. Navigate to Reports page
2. Select report type
3. Set date range (if applicable)
4. View report data
5. Export to CSV or print

## 🔐 Security Features

- **Role-based Access Control**: Different permission levels for Admin, Staff, and Agents
- **Data Validation**: Client-side validation for all inputs
- **XSS Protection**: Sanitized inputs and outputs
- **CORS Configuration**: Secure API communication (when backend is integrated)

## 🚦 Current Status & Limitations

### ✅ Implemented Features
- Complete borrower management with lifecycle tracking
- Loan creation, tracking, and foreclosure
- Collection recording with multiple payment modes
- Comprehensive reporting suite
- Dashboard with real-time analytics
- Staff and agent management
- Unrecoverable loans tracking
- Data integrity validations

### 🔄 Future Enhancements
- Backend API integration for persistent storage
- User authentication and authorization
- SMS/Email notifications for EMI reminders
- Mobile app (React Native)
- WhatsApp integration for collections
- Advanced analytics and forecasting
- Bulk operations (import/export)
- Multi-branch support
- Automated EMI scheduling
- Document management (KYC uploads)

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is proprietary software. All rights reserved.

## 👨‍💻 Development Team

Built with ❤️ for microfinance institutions and small lending businesses.

## 📞 Support

For support, feature requests, or bug reports, please open an issue in the GitHub repository.

---

**Note**: This application uses browser local storage for data persistence. For production use, integrate with a proper backend database system.
