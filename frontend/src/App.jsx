import { BrowserRouter, Routes, Route } from "react-router-dom"
import Navbar from "./components/Navbar"
import Footer from "./components/Footer"
import Hero from "./pages/dashboard/Hero"
import About from "./pages/dashboard/About"
import Owner from "./pages/dashboard/Owner"
// import Appointment from "./pages/Appointment"
import Courses from "./pages/Courses"
import Gallery from "./pages/Gallery"
import GalleryUpload from "./pages/GalleryUpload"
import AdminRoute from "./components/AdminRoute"
import TeacherRoute from "./components/TeacherRoute"
import TeacherLayout from "./layouts/TeacherLayout"
import TeacherDashboard from "./pages/teacher/Dashboard"
import TeacherSchedule from "./pages/teacher/Schedule"
import TeacherBatchDetail from "./pages/teacher/BatchDetail"
import TeacherHistory from "./pages/teacher/History"
import TeacherReschedule from "./pages/teacher/Reschedule"
import TeacherProfile from "./pages/teacher/Profile"

function Home() {
  return (
    <>
      <Hero />
      <About />
      <Owner />
      {/* <Appointment /> */}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route
          path="/gallery/upload"
          element={
            <AdminRoute>
              <GalleryUpload />
            </AdminRoute>
          }
        />
        <Route
          path="/teacher"
          element={
            <TeacherRoute>
              <TeacherLayout />
            </TeacherRoute>
          }
        >
          <Route index element={<TeacherDashboard />} />
          <Route path="schedule" element={<TeacherSchedule />} />
          <Route path="batches/:batchId" element={<TeacherBatchDetail />} />
          <Route path="batches/:batchId/history" element={<TeacherHistory />} />
          <Route path="reschedule" element={<TeacherReschedule />} />
          <Route path="profile" element={<TeacherProfile />} />
        </Route>
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;