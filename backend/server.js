import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { authenticate } from './middleware/auth.middleware.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

// CORS Configuration
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // List of allowed origins
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:5173',
      'http://localhost:5174',
      'http://localhost:5175',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:3000',
      'https://vaalboss.onrender.com',
      'https://vaalhr.onrender.com', // Keep old URL for backward compatibility
      process.env.FRONTEND_URL,
      process.env.VITE_API_URL?.replace('/api', ''),
    ].filter(Boolean); // Remove undefined values
    
    // Allow all origins in development, or check against allowed list
    if (process.env.NODE_ENV === 'development' || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      // In production, allow specific origins
      if (allowedOrigins.some(allowed => origin.includes(allowed))) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    }
  },
  credentials: true, // Allow cookies/auth headers
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Authorization'],
  optionsSuccessStatus: 200 // Some legacy browsers (IE11, various SmartTVs) choke on 204
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(join(__dirname, 'uploads')));

// Routes
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import employeeRoutes from './routes/employee.routes.js';
import departmentRoutes from './routes/department.routes.js';
import designationRoutes from './routes/designation.routes.js';
import attendanceRoutes from './routes/attendance.routes.js';
import shiftRoutes from './routes/shift.routes.js';
import shiftAssignmentRoutes from './routes/shiftAssignment.routes.js';
import shiftRotationRoutes from './routes/shiftRotation.routes.js';
import shiftChangeRoutes from './routes/shiftChange.routes.js';
import leaveRoutes from './routes/leave.routes.js';
import payrollRoutes from './routes/payroll.routes.js';
import assetRoutes from './routes/asset.routes.js';
import expenseRoutes from './routes/expense.routes.js';
import grievanceRoutes from './routes/grievance.routes.js';
import onboardingRoutes from './routes/onboarding.routes.js';
import recruitmentRoutes from './routes/recruitment.routes.js';
import documentRoutes from './routes/document.routes.js';
import settingsRoutes from './routes/settings.routes.js';
import companyRoutes from './routes/company.routes.js';
import auditRoutes from './routes/audit.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import roleRoutes from './routes/role.routes.js';
import permissionRoutes from './routes/permission.routes.js';
import geoFenceRoutes from './routes/geoFence.routes.js';
import essRoutes from './routes/ess.routes.js';
import performanceCycleRoutes from './routes/performanceCycle.routes.js';
import goalRoutes from './routes/goal.routes.js';
import selfAssessmentRoutes from './routes/selfAssessment.routes.js';
import performanceReviewRoutes from './routes/performanceReview.routes.js';
import resignationRoutes from './routes/resignation.routes.js';
import exitProcessingRoutes from './routes/exitProcessing.routes.js';
import finalSettlementRoutes from './routes/finalSettlement.routes.js';
import attendanceModeConfigRoutes from './routes/attendanceModeConfig.routes.js';
import cameraRoutes from './routes/camera.routes.js';
import cameraAssignmentRoutes from './routes/cameraAssignment.routes.js';
import cameraMonitoringRoutes from './routes/cameraMonitoring.routes.js';
import autoPunchInRoutes from './routes/autoPunchIn.routes.js';
import faceAttendanceLogRoutes from './routes/faceAttendanceLog.routes.js';
import trainingRoutes from './routes/training.routes.js';
import occupationalHealthRoutes from './routes/occupationalHealth.routes.js';
import privilegingRoutes from './routes/privileging.routes.js';
import { getOrganizationTree } from './controllers/organization.controller.js';

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/designations', designationRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/shift-assignments', shiftAssignmentRoutes);
app.use('/api/shift-rotations', shiftRotationRoutes);
app.use('/api/shift-changes', shiftChangeRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/payroll', payrollRoutes);
app.use('/api/assets', assetRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/grievances', grievanceRoutes);
app.use('/api/onboarding', onboardingRoutes);
app.use('/api/recruitment', recruitmentRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/permissions', permissionRoutes);
app.use('/api/geofences', geoFenceRoutes);
app.use('/api/ess', essRoutes);
app.use('/api/performance-cycles', performanceCycleRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/self-assessments', selfAssessmentRoutes);
app.use('/api/performance-reviews', performanceReviewRoutes);
app.use('/api/resignations', resignationRoutes);
app.use('/api/exit', exitProcessingRoutes);
app.use('/api/settlements', finalSettlementRoutes);
app.use('/api/attendance-modes', attendanceModeConfigRoutes);
app.use('/api/cameras', cameraRoutes);
app.use('/api/camera-assignments', cameraAssignmentRoutes);
app.use('/api/camera-monitoring', cameraMonitoringRoutes);
app.use('/api/auto-punch-in', autoPunchInRoutes);
app.use('/api/face-attendance-logs', faceAttendanceLogRoutes);
app.use('/api/training', trainingRoutes);
app.use('/api/occupational-health', occupationalHealthRoutes);
app.use('/api/privileging', privilegingRoutes);

// Organization tree endpoint
app.get('/api/organization/tree', authenticate, getOrganizationTree);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'HRMS API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// MongoDB connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected successfully');
    const PORT = process.env.PORT || 5000;
    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });

    // Handle port already in use error
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use!`);
        console.error(`💡 Please stop the process using port ${PORT} or use a different port.`);
        console.error(`💡 To find and kill the process: netstat -ano | findstr :${PORT}`);
        process.exit(1);
      } else {
        console.error('❌ Server error:', error);
        process.exit(1);
      }
    });
  })
  .catch((error) => {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  });

export default app;
