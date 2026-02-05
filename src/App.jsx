/**
 * Root Application Component
 * 
 * This is the main application component that configures routing for the entire
 * driving school management system. It handles three main user roles:
 * - Admin: Full system access and management
 * - Instructor: Student and session management
 * - Guest: Public-facing forms and schedules
 * 
 * The app initializes authentication on mount and protects routes using RequiresAuth.
 */

import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import RequiresAuth from "./pages/auth/RequiresAuth";
import useUserStore from "./services/stores/userStore";
import Login from "./pages/auth/Login";
import AdminLogin from "./pages/auth/AdminLogin";
import AdminDashboard from "./pages/dashboards/admin/AdminDashboard";
import AdminStudents from "./pages/dashboards/admin/Students";
import AdminUpdateStudents from "./pages/dashboards/admin/UpdateStudent";
import AdminInstructors from "./pages/dashboards/admin/Instructors";
import AdminUpdateInstructors from "./pages/dashboards/admin/UpdateInstructor";
import AdminUpdateContractors from "./pages/dashboards/admin/UpdateContractor";
import AdminDrivingSessions from "./pages/dashboards/admin/DrivingSessions";
import AdminUpdateDrivingSession from "./pages/dashboards/admin/UpdateDrivingSession";
import AdminViewInstructor from "./pages/dashboards/admin/ViewInstructor";
import AdminViewStudent from "./pages/dashboards/admin/ViewStudent";
import AdminDocuments from "./pages/dashboards/admin/Documents";
import AdminProfile from "./pages/dashboards/admin/Profile";
import ContractorProfile from "./pages/dashboards/admin/ViewContractor";
import AdminRequest from "./pages/auth/AdminRequest";
import AdminReset from "./pages/auth/AdminReset";
import AdminOneOnOneSessions from "./pages/dashboards/admin/OneOnOneSessions";
import AdminUpdateOneOnOneSession from "./pages/dashboards/admin/UpdateOneOnOneSession";
import Packages from "./pages/dashboards/admin/Package";
import Bookkeeping from "./pages/dashboards/admin/Bookkeeping";
import AdminPendingStudents from "./pages/dashboards/admin/PendingStudents";
import Cities from "./pages/dashboards/admin/Cities";

import InstructorDashboard from "./pages/dashboards/instructor/InstructorDashboard";
import InstructorDrivingSessions from "./pages/dashboards/instructor/DrivingSessions";
import InstructorUpdateDrivingSession from "./pages/dashboards/instructor/UpdateDrivingSession";
import InstructorStudents from "./pages/dashboards/instructor/Students";
import InstructorUpdateStudents from "./pages/dashboards/instructor/UpdateStudent";
import InstructorViewStudent from "./pages/dashboards/instructor/ViewStudent";
import InstructorProfile from "./pages/dashboards/instructor/Profile";
import InstructorDocuments from "./pages/dashboards/instructor/Documents";
import InstructorOneOnOneSessions from "./pages/dashboards/instructor/OneOnOneSessions";
import InstructorUpdateOneOnOneSession from "./pages/dashboards/instructor/UpdateOneOnOneSession";
import InstructorPendingStudents from "./pages/dashboards/instructor/PendingStudents";
import InstructorCalendar from "./pages/dashboards/instructor/Calendar";
import InstructorCreateSchedule from "./pages/dashboards/instructor/CreateSchedule";
import InstructorScheduleDetail from "./pages/dashboards/instructor/ScheduleDetail";

// import ContractorDashboard from "./pages/dashboards/contractor/ContractorDashboard";

import { SuccessAssign } from "./pages/guest/SuccessAssign";
import { FailureAssign } from "./pages/guest/FailureAssign";
import Contractors from "./pages/dashboards/admin/Contractors";
import EmailLogs from "./pages/dashboards/admin/EmailLogs";
import FluentformLogs from "./pages/dashboards/admin/FluentformLogs";
import ViewFluentFormLog from "./pages/dashboards/admin/ViewFluentFormLog";
import Reschedule from "./pages/guest/Reschedule";
import { ThankYou } from "./pages/guest/ThankYou";
import { Payment } from "./pages/guest/Payment";
import SignedContracts from "./pages/dashboards/admin/SignedContracts";
import InstructorSignedContracts from "./pages/dashboards/instructor/SignedContracts";
import RescheduleSubmissions from "./pages/dashboards/admin/RescheduleSubmissions";
import ContractForm from "./pages/guest/ContractForm";
import ViewSchedule from "./pages/guest/ViewSchedule";
import TransferForm from "./pages/guest/TransferForm";
import TransferSuccess from "./pages/guest/TransferSuccess";
import { LicensesBatches } from "./pages/dashboards/admin/LicensesBatches";
import { Licenses as InstructorLicenses } from "./pages/dashboards/instructor/Licenses";
import { InstructorLicenses as AdminInstructorLicenses } from "./pages/dashboards/admin/InstructorLicenses";
import LicensesBundles from "./pages/dashboards/admin/LicensesBundles";
import LicenseBatchDetail from "./pages/dashboards/admin/LicenseBatchDetail";
import Calendars from "./pages/dashboards/admin/Calendars";
import ViewCalendar from "./pages/dashboards/admin/ViewCalendar";

/**
 * Main App Component
 * 
 * Configures all application routes and initializes authentication state.
 * Routes are organized by user role (admin, instructor, guest) and protected
 * where necessary using the RequiresAuth wrapper component.
 * 
 * @returns {JSX.Element} The configured application with routing
 */
function App() {
  const initializeAuth = useUserStore((state) => state.initializeAuth);

  useEffect(() => {
    // Initialize authentication state from localStorage on app startup
    initializeAuth();
  }, [initializeAuth]);

  return (
    <>
      <Router>
        <Routes>
          {/* Public Guest Routes - No authentication required */}
          
          {/* Reschedule and payment flows */}
          <Route path="/reschedule" element={<Reschedule />} />
          <Route path="/thank-you" element={<ThankYou />} />
          <Route path="/contract" element={<ContractForm />} />
          <Route path="/view-schedule/:userId" element={<ViewSchedule />} />
          <Route path="/transfer/:studentId" element={<TransferForm />} />
          <Route path="/transfer-success" element={<TransferSuccess />} />
          <Route path="/reschedule/:token" element={<Payment />} />
          
          {/* Authentication routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/success" element={<SuccessAssign />} />
          <Route path="/failure" element={<FailureAssign />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/reset" element={<AdminRequest />} />
          <Route path="/password-reset/:token" element={<AdminReset />} />
          
          {/* Protected Routes - Require authentication */}
          {/* Protected Routes - Require authentication */}
          <Route element={<RequiresAuth />}>
            {/* Admin Routes - Full system management capabilities */}
            
            {/* Dashboard and main views */}
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            
            {/* Student management */}
            <Route path="/admin/students" element={<AdminStudents />} />
            <Route
              path="/admin/pending-students"
              element={<AdminPendingStudents />}
            />
            <Route
              path="/admin/students/create"
              element={<AdminUpdateStudents />}
            />
            <Route
              path="/admin/students/edit/:id"
              element={<AdminUpdateStudents />}
            />

            {/* Instructor management */}
            <Route path="/admin/instructors" element={<AdminInstructors />} />
            <Route
              path="/admin/instructors/create"
              element={<AdminUpdateInstructors />}
            />
            <Route
              path="/admin/instructors/edit/:id"
              element={<AdminUpdateInstructors />}
            />

            {/* Driving session management */}
            <Route
              path="/admin/driving-sessions"
              element={<AdminDrivingSessions />}
            />
            <Route
              path="/admin/driving-sessions/create"
              element={<AdminUpdateDrivingSession />}
            />
            <Route
              path="/admin/driving-sessions/edit/:id"
              element={<AdminUpdateDrivingSession />}
            />
            <Route
              path="/admin/instructors/view/:id"
              element={<AdminViewInstructor />}
            />

            <Route
              path="/admin/students/view/:id"
              element={<AdminViewStudent />}
            />

            {/* One-on-one session management */}
            <Route
              path="/admin/one-on-one-sessions"
              element={<AdminOneOnOneSessions />}
            />

            <Route
              path="/admin/one-on-one-sessions/create"
              element={<AdminUpdateOneOnOneSession />}
            />

            <Route
              path="/admin/one-on-one-sessions/edit/:id"
              element={<AdminUpdateOneOnOneSession />}
            />

            {/* Documents, profile, and system management */}
            <Route path="/admin/documents" element={<AdminDocuments />} />

            <Route path="/admin/profile" element={<AdminProfile />} />

            <Route path="/admin/packages" element={<Packages />} />

            <Route path="/admin/bookkeeping" element={<Bookkeeping />} />

            <Route
              path="/admin/pending-students"
              element={<AdminPendingStudents />}
            />

            <Route path="/admin/email-logs" element={<EmailLogs />} />

            <Route path="/admin/cities" element={<Cities />} />

            <Route path="/admin/fluentform-logs" element={<FluentformLogs />} />

            <Route
              path="/admin/signed-contracts"
              element={<SignedContracts />}
            />
            <Route
              path="/admin/fluentform-logs/:id"
              element={<ViewFluentFormLog />}
            />

            <Route
              path="/admin/reschedule-submissions"
              element={<RescheduleSubmissions />}
            />

            <Route
              path="/admin/license-bundles"
              element={<LicensesBundles />}
            />

            <Route
              path="/admin/license-bundles/:id"
              element={<LicensesBatches />}
            />

            <Route path="/admin/calendars" element={<Calendars />} />
            <Route
              path="/admin/calendar/:calendarId"
              element={<ViewCalendar />}
            />

            <Route
              path="/admin/license-batches/:id"
              element={<InstructorLicenses />}
            />

            <Route
              path="/admin/license-batches/:id/detail"
              element={<LicenseBatchDetail />}
            />

            {/* Instructor Routes - Student and session management for instructors */}
            
            {/* Dashboard and calendar */}
            <Route
              path="/instructor/dashboard"
              element={<InstructorDashboard />}
            />
            <Route
              path="/instructor/calendar"
              element={<InstructorCalendar />}
            />
            <Route
              path="/instructor/calendar/create"
              element={<InstructorCreateSchedule />}
            />
            <Route
              path="/instructor/calendar/schedules/:id"
              element={<InstructorScheduleDetail />}
            />
            
            {/* Driving session management */}
            <Route
              path="/instructor/driving-sessions"
              element={<InstructorDrivingSessions />}
            />
            <Route
              path="/instructor/driving-sessions/create"
              element={<InstructorUpdateDrivingSession />}
            />
            <Route
              path="/instructor/driving-sessions/edit/:id"
              element={<InstructorUpdateDrivingSession />}
            />
            
            {/* Student management */}
            <Route
              path="/instructor/students"
              element={<InstructorStudents />}
            />
            <Route
              path="/instructor/students/create"
              element={<InstructorUpdateStudents />}
            />
            <Route
              path="/instructor/students/edit/:id"
              element={<InstructorUpdateStudents />}
            />
            <Route
              path="/instructor/students/view/:id"
              element={<InstructorViewStudent />}
            />
            
            {/* Documents and one-on-one sessions */}
            <Route
              path="/instructor/documents"
              element={<InstructorDocuments />}
            />
            <Route
              path="/instructor/one-on-one-sessions"
              element={<InstructorOneOnOneSessions />}
            />

            <Route
              path="/instructor/one-on-one-sessions/create"
              element={<InstructorUpdateOneOnOneSession />}
            />

            <Route
              path="/instructor/one-on-one-sessions/edit/:id"
              element={<InstructorUpdateOneOnOneSession />}
            />

            <Route
              path="/instructor/pending-students"
              element={<InstructorPendingStudents />}
            />

            <Route path="/instructor/profile" element={<InstructorProfile />} />

            <Route
              path="/instructor/signed-contracts"
              element={<InstructorSignedContracts />}
            />
            
            <Route
              path="/instructor/licenses"
              element={<InstructorLicenses />}
            />
            
            {/* Contractor Routes - Contractor profile management */}
            <Route path="/admin/contractors" element={<Contractors />} />

            <Route
              path="/admin/contractors/create"
              element={<AdminUpdateContractors />}
            />

            <Route
              path="/admin/contractors/edit/:id"
              element={<AdminUpdateContractors />}
            />
            <Route
              path="/admin/contractors/view/:id"
              element={<ContractorProfile />}
            />

            <Route
              path="/admin/instructor-licenses"
              element={<AdminInstructorLicenses />}
            />
          </Route>
          
          {/* Fallback route - redirect to login */}
          <Route path="*" element={<Login />} />
        </Routes>
      </Router>
    </>
  );
}

export default App;
