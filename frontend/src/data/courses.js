import mic from "../assets/course-mic.jpg";
import tabla from "../assets/course-tabla.jpg";
import drums from "../assets/course-drums.jpg";
import guitar from "../assets/course-guitar.jpg";
import keyboard from "../assets/course-keyboard.jpg";
import flute from "../assets/course-flute.jpg";
import harmonium from "../assets/harmonium.png";

const courses = [
  {
    slug: "karaoke-singing",
    title: "Karaoke Singing",
    category: "western",
    description: "Build confidence performing your favourite songs with the right pitch, breath control, and stage presence.",
    ageLabel: "All Ages",
    image: mic,
  },
  {
    slug: "piano-keyboard",
    title: "Piano & Keyboard",
    category: "western",
    description: "From basic foundations to complex chords and repertoire, learn piano and keyboard at your own pace.",
    ageLabel: "All Ages",
    image: keyboard,
  },
  {
    slug: "guitar-ukulele",
    title: "Guitar & Ukulele",
    category: "western",
    description: "Master chords, strumming patterns, and solos across acoustic, electric, and ukulele styles.",
    ageLabel: "All Ages",
    image: guitar,
  },
  {
    slug: "drums",
    title: "Drums",
    category: "western",
    description: "Develop rhythmic precision, coordination, and groove across a variety of musical genres.",
    ageLabel: "All Ages",
    image: drums,
  },
  {
    slug: "classical-vocals",
    title: "Classical Vocals",
    category: "hindustani",
    description: "Explore the ragas and rich heritage of Hindustani classical singing traditions.",
    ageLabel: "All Ages",
    image: mic,
  },
  {
    slug: "harmonium",
    title: "Harmonium",
    category: "hindustani",
    description: "Learn to accompany classical and devotional singing with harmonium technique and theory.",
    ageLabel: "All Ages",
    image: harmonium,
  },
  {
    slug: "tabla",
    title: "Tabla",
    category: "hindustani",
    description: "Build rhythm and taal fundamentals through traditional Hindustani percussion training.",
    ageLabel: "All Ages",
    image: tabla,
  },
  {
    slug: "flute",
    title: "Flute",
    category: "hindustani",
    description: "Discover breath control and melody through the timeless sound of the Indian bansuri.",
    ageLabel: "All Ages",
    image: flute,
  },
];

export default courses;
