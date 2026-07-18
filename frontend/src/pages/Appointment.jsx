import { useState, useEffect } from "react"
import BookingModal from "../components/BookingModal"
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function Appointment() {
    const backend_url = import.meta.env.VITE_BACKEND_URL
    const { user } = useAuth();
    const [showModal, setShowModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [UserData, setUserData] = useState({
        "name": "",
        "phone": "",
        "email": "",
        "age": "",
        "course": ""
    });

    const courses = [
        "Classical Vocals /Harmonium",
        "Karaoke Singing",
        "Piano / Keyboard",
        "Guitar / Ukulele",
        "Flute",
        "Drums",
        "Tabla",
        "Violin"
    ];

    // prefilling name/email for signed-in users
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
            [e.target.name]: e.target.value
        });
    }


    async function handleSubmit(e) {
        e.preventDefault();

        setSubmitting(true);
        try {
            const res = await fetch(
                `${backend_url}/api/book_appointment`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify(UserData)
            }
            );

            const data = await res.json()
            console.log(data);

            if (res.ok){
                toast.success("🎵 Trial class booked successfully!");
                setShowModal(false);
                // resetting user data 

                setUserData({
                name: "",
                phone: "",
                email: "",
                age: "",
                course: ""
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
        <section className="bg-[#F8F4EC] py-20 sm:py-24 lg:py-32 px-4 sm:px-6 text-center">

            <h2 className="text-3xl sm:text-4xl lg:text-6xl text-[#1B1B1B] font-display">
                Start Your Musical Journey
            </h2>

            <div className="w-36 h-[2px] bg-[#E38B1A] mx-auto mt-7 rounded-full" />

            <p className="mt-8 text-[#E38B1A] uppercase tracking-[3px] sm:tracking-[6px] text-xs sm:text-sm">
                Book A Trial Class Now
            </p>

            <p className="mt-8 text-gray-600 max-w-3xl mx-auto text-base sm:text-lg leading-8">
                Fill in your details and our team will contact you to schedule
                a trial class at FifthNote Music Academy.
            </p>

            <button
                onClick={() => setShowModal(true)}
                className="mt-10 sm:mt-12 w-full max-w-xs sm:w-auto sm:max-w-none px-10 py-4 min-h-11 bg-[#E38B1A] text-white rounded-2xl
        hover:bg-orange-600 transition shadow-lg"
            >
                Book A Trial Class
            </button>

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
    )
}
