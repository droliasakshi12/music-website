import { useState } from "react";
import toast from "react-hot-toast";
import { ArrowRight } from "lucide-react";
import BookingModal from "../components/BookingModal";
import courses from "../data/courses";

const filters = [
  { key: "all", label: "All Programs" },
  { key: "western", label: "Western" },
  { key: "hindustani", label: "Hindustani" },
];

export default function Courses() {
  const backend_url = import.meta.env.VITE_BACKEND_URL;

  const [activeCategory, setActiveCategory] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [UserData, setUserData] = useState({
    name: "",
    phone: "",
    email: "",
    age: "",
    course: "",
  });

  const visibleCourses =
    activeCategory === "all"
      ? courses
      : courses.filter((c) => c.category === activeCategory);

  const courseTitles = courses.map((c) => c.title);

  function handleChanges(e) {
    setUserData({
      ...UserData,
      [e.target.name]: e.target.value,
    });
  }

  function handleLearnMore(courseTitle) {
    setUserData((prev) => ({ ...prev, course: courseTitle }));
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setSubmitting(true);
    try {
      const res = await fetch(`${backend_url}/api/book_appointment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(UserData),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("🎵 Trial class booked successfully!");
        setShowModal(false);

        setUserData({
          name: "",
          phone: "",
          email: "",
          age: "",
          course: "",
        });
      } else {
        toast.error(data.message || "Booking failed. Please try again.");
      }
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="bg-[#F8F4EC] min-h-screen">
      {/* Hero banner */}
      <div className="py-16 sm:py-20 px-4 sm:px-6 text-center">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl leading-tight text-[#1B1B1B] font-display">
          Master Your <span className="text-[#E38B1A] italic">Craft.</span>
        </h1>
        <p className="mt-4 text-gray-600 max-w-xl mx-auto">
          From the soul of Indian classical traditions to the precision of
          modern Western music, discover a sanctuary for artistic growth at
          FifthNote.
        </p>
      </div>

      {/* Filter bar + grid */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-20 sm:pb-24">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl text-[#1B1B1B] font-display">
            Our Courses
          </h2>

          <div className="flex gap-2">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setActiveCategory(f.key)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  activeCategory === f.key
                    ? "bg-[#E38B1A] text-white"
                    : "bg-white text-[#1B1B1B] border border-gray-200 hover:border-[#E38B1A]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleCourses.map((course) => (
            <div
              key={course.slug}
              className="bg-white rounded-2xl shadow-sm overflow-hidden"
            >
              <img
                src={course.image}
                alt={course.title}
                className="w-full h-48 object-cover"
              />

              <div className="p-5">
                <h3 className="text-xl text-[#1B1B1B] font-display">
                  {course.title}
                </h3>
                <p className="text-sm text-gray-600 mt-2">
                  {course.description}
                </p>
                <p className="text-xs text-gray-500 mt-3 uppercase tracking-wide">
                  {course.ageLabel}
                </p>

                <button
                  onClick={() => handleLearnMore(course.title)}
                  className="mt-4 w-full flex items-center justify-center gap-2 px-5 py-2.5 bg-[#F97316] text-white rounded-xl hover:bg-orange-600 transition text-sm font-semibold"
                >
                  Learn More
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <BookingModal
        showModal={showModal}
        setShowModal={setShowModal}
        handleSubmit={handleSubmit}
        handleChanges={handleChanges}
        UserData={UserData}
        courses={courseTitles}
        submitting={submitting}
      />
    </section>
  );
}
