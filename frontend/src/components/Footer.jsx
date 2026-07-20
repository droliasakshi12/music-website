import { Link } from "react-router-dom";
import { GraduationCap, Users, Music2, Phone, MapPin } from "lucide-react";
import logo from "../assets/logo.png";
import ownerImage from "../assets/naitik_sir.jpg";

// lucide-react no longer ships brand/social icons, so these are small
// inline equivalents kept visually consistent with the lucide icon style.
function InstagramIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

const address =
  "4th Floor (Via Lift no. 03), VIP Plaza VIP Road, Vesu, Bharthana, Surat, Gujarat 395007";
const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  address
)}`;

const features = [
  {
    icon: GraduationCap,
    title: "Personalised Learning",
    description:
      "Classes that adapt to your pace, from absolute beginner to advanced.",
  },
  {
    icon: Users,
    title: "300+ Happy Students",
    description: "A growing community of learners across all age groups.",
  },
  {
    icon: Music2,
    title: "8 Instruments & Styles",
    description: "Vocals, Harmonium, Piano, Guitar/Ukelele, Flute, Drums, Tabla, Violin.",
  },
];

const socialLinks = [
  {
    icon: InstagramIcon,
    label: "Instagram",
    href: "https://www.instagram.com/fifthnote_surat",
  },
  {
    icon: FacebookIcon,
    label: "Facebook",
    href: "https://www.facebook.com/thefifthnote",
  },
];

function Footer() {
  return (
    <footer className="bg-[#1B1B1B]">
      {/* Part A — Why FifthNote strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left: heading + feature bullets */}
          <div>
            <h3 className="text-3xl sm:text-4xl text-white font-display mb-8">
              Why FifthNote
            </h3>

            <div className="flex flex-col gap-6">
              {features.map(({ icon: Icon, title, description }) => (
                <div key={title} className="flex items-start gap-4">
                  <Icon size={24} className="text-[#E38B1A] shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-semibold">{title}</p>
                    <p className="text-gray-400 text-sm mt-1">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: quote card */}
          <div className="bg-[#262626] rounded-2xl p-8">
            <blockquote className="italic text-gray-200 text-xl sm:text-2xl leading-relaxed">
              "Music is not only an art—it is a language that connects hearts
              and generations."
            </blockquote>

            <div className="flex items-center gap-3 mt-6">
              <img
                src={ownerImage}
                alt="Naitik Panday"
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <p className="text-white font-semibold text-sm">
                  Naitik Panday
                </p>
                <p className="text-gray-400 text-xs">Academy Director</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Part B — footer columns + copyright */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-gray-800 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img
                src={logo}
                alt="FifthNote Logo"
                className="h-10 w-10 rounded-lg object-contain"
              />
              <span className="text-xl text-white font-display">
                FifthNote
              </span>
            </div>
            <p className="text-gray-400 text-sm">
              The Music School Of Surat.
            </p>
          </div>

          {/* Explore */}
          <div>
            <p className="text-white uppercase text-sm tracking-wide mb-4">
              Explore
            </p>
            <div className="flex flex-col gap-3">
              <Link
                to="/"
                className="text-gray-400 hover:text-[#E38B1A] transition text-sm"
              >
                Home
              </Link>
              <Link

                to="/courses"
                className="text-gray-400 hover:text-[#E38B1A] transition text-sm"
              >
                Courses
              </Link>
              <Link
                to="/gallery"
                className="text-gray-400 hover:text-[#E38B1A] transition text-sm"
              >
                Gallery
              </Link>
            </div>
          </div>

          {/* Get in Touch */}
          <div>
            <p className="text-white uppercase text-sm tracking-wide mb-4">
              Get in Touch
            </p>
            <div className="flex flex-col gap-3">
              <a
                href="tel:+918460388688"
                className="flex items-start gap-2 text-gray-400 hover:text-[#E38B1A] transition text-sm"
              >
                <Phone size={16} className="shrink-0 mt-0.5" />
                <span>084603 88688</span>
              </a>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 text-gray-400 hover:text-[#E38B1A] transition text-sm"
              >
                <MapPin size={16} className="shrink-0 mt-0.5" />
                <span>{address}</span>
              </a>
            </div>
          </div>

          {/* Social */}
          <div>
            <p className="text-white uppercase text-sm tracking-wide mb-4">
              Social
            </p>
            <div className="flex items-center gap-3">
              {socialLinks.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="border border-gray-600 hover:border-[#E38B1A] text-gray-400 hover:text-[#E38B1A] rounded-full p-2 transition"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Copyright bar */}
        <div className="border-t border-gray-700 mt-10 pt-6 text-center text-gray-500 text-sm">
          © {new Date().getFullYear()} FifthNote Music Academy. All rights
          reserved.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
