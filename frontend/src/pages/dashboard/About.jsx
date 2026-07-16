import aboutImage from "../../assets/fn-class.png"

function About() {
  return (
    <section className="bg-[#F8F4EC] py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-8">

      <div className="w-full max-w-7xl mx-auto">

        {/* Heading */}
        <div className="text-center mb-12 lg:mb-20">
          <h2 className='text-3xl sm:text-4xl lg:text-5xl text-[#1B1B1B] font-display'>
            About FifthNote
          </h2>

          <div className="w-30 h-[2px] bg-[#E38B1A] mx-auto mt-7 rounded-full" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">

          {/* Left Side Image */}
          <div className="relative">

            <img
              src={aboutImage}
              alt="FifthNote Academy"
              className="rounded-2xl shadow-2xl w-full h-64 sm:h-96 lg:h-[550px] object-cover"
            />
             {/* Bottom Info */}
            <div className="mt-8 lg:mt-12 flex flex-wrap gap-x-8 gap-y-4 sm:gap-12 border-t border-[#E9D9C0] pt-8">
              <div>
                <h4 className="text-2xl sm:text-3xl font-bold text-[#E38B1A]">
                  Offline
                </h4>

                <p className="text-gray-600">
                  Interactive Classes
                </p>
              </div>

              <div>
                <h4 className="text-2xl sm:text-3xl font-bold text-[#E38B1A]">
                  All Ages
                </h4>
                <p className="text-gray-600">
                  No Age Limit
                </p>
              </div>
              <div>
                <h4 className="text-2xl sm:text-3xl font-bold text-[#E38B1A]">
                  Timings
                </h4>
                <p className="text-gray-600">
                    Flexible Timings
                </p>

              </div>
    
            </div>
            

          </div>

          {/* Right Side Content */}
          <div>

            <h3 className="text-2xl sm:text-3xl lg:text-4xl mb-8 text-[#1B1B1B] font-display">
              A Home For Every Music Lover
            </h3>

            <p className="text-gray-700 text-base sm:text-lg leading-7 sm:leading-9 mb-8">
              At FifthNote Music Academy, we believe that music is a universal
              language that inspires creativity, confidence, and lifelong
              learning.
            </p>

            <p className="text-gray-700 text-base sm:text-lg leading-7 sm:leading-9 mb-8">
              We provide quality offline music education in a warm, supportive,
              and artistic environment where students are encouraged to discover
              their unique musical journey and express themselves freely.
            </p>

            <p className="text-gray-700 text-base sm:text-lg leading-7 sm:leading-9 mb-12">
              Our classes welcome learners of every age and experience level,
              creating a vibrant community united by a shared love for music.
            </p>

            {/* Courses */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">

              <div className="bg-white rounded-2xl p-4 shadow-sm">
                Classical Vocals
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm">
                Harmonium
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm">
                Karaoke Singing
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm">
                Piano & Keyboard
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm">
                Guitar & Ukulele
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm">
                Flute
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm">
                Drums
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm">
                Tabla 
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

export default About;