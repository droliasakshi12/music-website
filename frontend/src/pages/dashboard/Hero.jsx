import { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Music2, Users, Star } from "lucide-react";
import fifthnote1 from "../../assets/fn.png";
import BookingModal from "../../components/BookingModal";
import { useAuth } from "../../context/AuthContext";

const stats = [
  { icon: Users, value: "300+", label: "Happy Students" },
  { icon: Star, value: "5+", label: "Years of Excellence" },
  { icon: Music2, value: "100+", label: "Live Performances" },
];

function Hero() {
  const backend_url = import.meta.env.VITE_BACKEND_URL;
  const { user } = useAuth();
  const navigate = useNavigate();
  const sectionRef = useRef(null);

  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [UserData, setUserData] = useState({
    name: "",
    phone: "",
    email: "",
    age: "",
    course: "",
  });

  const courses = [
    "Classical Vocals /Harmonium",
    "Karaoke Singing",
    "Piano / Keyboard",
    "Guitar / Ukulele",
    "Flute",
    "Drums",
    "Tabla",
    "Violin",
  ];

  useEffect(() => {
    if (user) {
      setUserData((prev) => ({
        ...prev,
        name: prev.name || user.name,
        email: prev.email || user.email,
      }));
    }
  }, [user]);

  function handleChanges(e) {
    setUserData({
      ...UserData,
      [e.target.name]: e.target.value,
    });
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

  function goToCourses() {
    navigate("/courses");
  }

  return (
    <section ref={sectionRef} className="relative w-full">
      {/* Full-bleed background image */}
      <div className="relative h-[80vh] sm:h-[80vh] lg:h-[90vh] min-h-[560px] w-full overflow-hidden">
        <img
          src={fifthnote1}
          alt="Music Academy"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-transparent" />

        {/* Overlay content */}
        <div className="relative z-10 h-full flex items-center px-4 sm:px-6 lg:px-16">
          <div className="max-w-xl text-center lg:text-left mx-auto lg:mx-0">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl leading-tight text-white font-display">
              Your Musical
              <br />
              <span className="text-[#E38B1A] italic">Journey</span> Starts
              Here
            </h1>

            <p className="mt-6 text-gray-200 text-base sm:text-lg max-w-md mx-auto lg:mx-0">
              Master your craft in a professional studio environment.
              FifthNote Music Academy for aspirants of all ages.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button
                onClick={() => setShowModal(true)}
                className="w-full sm:w-auto px-8 py-3 min-h-11 bg-[#E38B1A] text-white uppercase tracking-wide text-sm font-semibold rounded-xl hover:bg-orange-600 transition shadow-lg"
              >
                Book a Free Trial
              </button>

              <button
                onClick={goToCourses}
                className="w-full sm:w-auto px-8 py-3 min-h-11 bg-white/10 text-[#E38B1A] border border-[#E38B1A] uppercase tracking-wide text-sm font-semibold rounded-xl hover:bg-white/20 transition"
              >
                View All Courses
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Floating stats bar */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 -mt-12 sm:-mt-14">
        <div className="bg-[#FFFDFC] rounded-2xl shadow-2xl px-6 sm:px-10 py-6 sm:py-8 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-0 sm:divide-x divide-[#E9D9C0]">
          {stats.map(({ icon: Icon, value, label }) => (
            <div
              key={label}
              className="flex items-center justify-center gap-3 sm:gap-4"
            >
              <Icon size={28} className="text-[#E38B1A] shrink-0" />
              <div className="text-left">
                <p className="text-2xl sm:text-3xl font-bold text-[#E38B1A] font-display">
                  {value}
                </p>
                <p className="text-sm text-gray-600">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="h-10 sm:h-14 bg-[#F8F4EC]" />

      <BookingModal
        showModal={showModal}
        setShowModal={setShowModal}
        handleSubmit={handleSubmit}
        handleChanges={handleChanges}
        UserData={UserData}
        courses={courses}
        submitting={submitting}
      />
    </section>
  );
}

export default Hero;
