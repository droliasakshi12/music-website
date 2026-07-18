import sirimage from '../../assets/naitik_sir.jpg'

function Owner() {
    return (
        <section className="bg-[#F8F4EC] py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-8">
            <div className='w-full max-w-7xl mx-auto'>
                {/* HEADING CENTER*/}

                <div className='text-center mb-12 lg:mb-20'>
                    <h2 className='text-3xl sm:text-4xl lg:text-6xl text-[#1B1B1B] font-display'>
                        The Heart Behind Fifthnote
                    </h2>

                    <div className='w-35 h-[2px] bg-[#E38B1A] mx-auto mt-7 rounded-full' />
                </div>

                {/*COlUMN DIVISION */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">

                    {/*Left SIDE */}
                    <div className='relative'>
                        <h3 className="text-3xl sm:text-4xl lg:text-5xl mb-8 font-display">
                            Naitik Panday
                        </h3>
                        <p className="text-gray-700 text-base sm:text-lg leading-7 sm:leading-9 mb-8">
                            He is a prominent music instructor and core  member at FifthNote Music School in Vesu, Surat.
                            He is well-known in the local community for his expertise in both Indian classical and western music,
                            as well as his deep focus on teaching the core fundamentals of music.
                        </p>
                        <p className="text-gray-700 text-base sm:text-lg leading-7 sm:leading-9 mb-10">
                            FifthNote was established with the belief that music should be
                            accessible to everyone, regardless of age or experience.
                        </p>
                        <blockquote className="border-l-4 border-[#E38B1A] pl-6 italic text-xl sm:text-2xl text-gray-800">
                            "Music is not only an art—it is a language that connects hearts
                            and generations."
                        </blockquote>
                    </div>

                    {/*RIGHT Side */}
                    <div>
                        <img
                            src={sirimage}
                            alt="owner image"
              className="w-full h-72 sm:h-96 lg:h-[550px] object-cover rounded-3xl sm:rounded-[40px] shadow-2xl"/>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default Owner;