import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroSrcSet from '../assets/ayoshot.jpg?w=640;960;1280;1600;2000&format=webp&quality=75&as=srcset';
import heroSrc from '../assets/ayoshot.jpg?w=1280&format=webp&quality=75';
import heroMeta from '../assets/ayoshot.jpg?w=64&format=webp&as=metadata';

const Hero = () => {
  const navigate = useNavigate();

  const scrollToContact = () => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="min-h-screen flex items-center justify-center relative overflow-hidden bg-black">
      {/* The hero decides the size of the picture: this box is the hero minus the fixed navbar (top-16 = 64px,
          the navbar height), so the top of the photo starts just under the navbar instead of being
          hidden behind it. That is what was cutting off the heads. The image is pinned inside this box,
          so the photo's own dimensions can never push the section bigger or overflow it. */}
      <div className="absolute inset-x-0 bottom-0 top-16 z-0 overflow-hidden">
        {/* Hero is the first thing on screen: load it eagerly at high priority, never lazily. */}
        <img
          src={heroSrc}
          srcSet={heroSrcSet}
          sizes="100vw"
          width={heroMeta.width}
          height={heroMeta.height}
          alt="Professional photography"
          decoding="async"
          loading="eager"
          {...({ fetchpriority: 'high' } as Record<string, string>)}
          // object-cover fills the hero without stretching. object-position chooses what stays visible:
          // first number = left/right, second = up/down (0% = top of the photo, 100% = bottom; 36% keeps heads in view and shows little ceiling).
          className="absolute inset-0 block h-full w-full max-w-none object-cover object-[35%_36%] md:object-[50%_36%]"
        />
        <div className="absolute inset-0 bg-black/40"></div>
      </div>

      <div className="relative z-10 text-center text-white max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
          Capturing Life with Rhythmic
          <span className="block text-amber-300">Beautiful Moments</span>
        </h1>
        <p className="text-xl sm:text-2xl mb-8 max-w-2xl mx-auto leading-relaxed text-gray-200">
          Professional photography services for weddings, portraits, events, and commercial projects.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            onClick={scrollToContact}
            className="bg-amber-500 hover:bg-amber-600 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl"
          >
            <span>Book Your Session</span>
            <ArrowRight className="w-5 h-5" />
          </button>
          <Link
            to="/archive"
            className="border-2 border-white text-white hover:bg-white hover:text-gray-800 px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300"
          >
            View R.A
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Hero;