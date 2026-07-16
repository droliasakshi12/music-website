import {
  User,
  Mail,
  Phone,
  Calendar,
  Music2,
  Shield,
} from "lucide-react";
import Modal from "./ui/Modal";
import Field from "./ui/Field";

const compactInputClass = "pl-11 pr-4 py-3 rounded-xl";
export default function BookingModal({
  showModal,
  setShowModal,
  handleSubmit,
  handleChanges,
  UserData,
  courses,
  submitting,
}) {
  return (
    <Modal
      open={showModal}
      onClose={() => setShowModal(false)}
      widthClass="max-w-md sm:max-w-md md:max-w-lg"
      paddingClass="p-4 sm:p-6"
    >

        {/* Header */}
        <div className="text-center mb-5">
          <div className="flex items-center justify-center mb-3">
            <Music2
              size={24}
              className="text-[#E38B1A]"
            />
          </div>

          <h2 className="text-2xl sm:text-3xl text-[#1B1B1B] font-display">
            Book a Trial Class
          </h2>
          <p className="mt-2 text-gray-500 text-sm">
            Fill in your details and we'll get back to you.
          </p>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-3"
        >
          {/* Name */}
          <Field
            id="booking-name"
            label="Full Name"
            icon={User}
            inputClass={compactInputClass}
            type="text"
            name="name"
            value={UserData.name}
            onChange={handleChanges}
            placeholder="Full Name"
            required
          />

          {/* Email */}

          <Field
            id="booking-email"
            label="Email Address"
            icon={Mail}
            inputClass={compactInputClass}
            type="email"
            name="email"
            value={UserData.email}
            onChange={handleChanges}
            placeholder="Email Address"
            required
          />

          {/* Age */}

          <Field
            id="booking-age"
            label="Age"
            icon={Calendar}
            inputClass={compactInputClass}
            type="number"
            name="age"
            min="1"
            max="100"
            value={UserData.age}
            onChange={handleChanges}
            placeholder="Age"
            required
          />

          {/* Phone */}
          <Field
            id="booking-phone"
            label="Phone Number"
            icon={Phone}
            inputClass={compactInputClass}
            type="tel"
            name="phone"
            value={UserData.phone}
            onChange={handleChanges}
            placeholder="Phone Number"
            required
          />

          {/* Course */}

          <div className="relative md:col-span-2">
            <label htmlFor="booking-course" className="sr-only">
              Course
            </label>

            <Music2
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#E38B1A] pointer-events-none"
            />

            <select
              id="booking-course"
              name="course"
              value={UserData.course}
              onChange={handleChanges}
              required
              className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-[#E38B1A]"
            >
              <option value="">
                Select Course
              </option>

              {courses.map((course) => (
                <option
                  key={course}
                  value={course}
                >
                  {course}
                </option>
              ))}
            </select>
          </div>

          {/* Submit */}
          <div className="md:col-span-2 flex justify-center">
            <button
              type="submit"
              disabled={submitting}
              className="sm:w-auto min-w-[180px] px-8 py-3 min-h-11 rounded-xl bg-[#F97316] text-white text-sm font-semibold font-display hover:bg-orange-600 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? "Booking..." : "Book Trial Class"}
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-center gap-3 mt-4 text-gray-500">
          <Shield
            size={18}
            className="text-[#E38B1A] shrink-0"
          />
          <p className="text-sm">
            Your information is secure and will not be shared.
          </p>
        </div>
    </Modal>
  );
}

