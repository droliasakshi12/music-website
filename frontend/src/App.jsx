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
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;