import { Link } from 'react-router-dom';
import { Ear, ClipboardList, Eye, ArrowRight } from 'lucide-react';

/**
 * Homepage "Recent Work" section. The repeated category cards are gone;
 * the photographs live in the Rhythmic Archive.
 */
const points = [
  { icon: Ear, title: 'Listen first', text: 'Every session starts with understanding your story, your people and what you want to remember.' },
  { icon: ClipboardList, title: 'Plan well', text: 'Locations, light and timing are worked out ahead so the day itself feels easy.' },
  { icon: Eye, title: 'Stay present', text: 'Attentive and alert to the moments in between, where the honest pictures happen.' },
];

const Studio = () => (
  <section id="portfolio" className="py-20 bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-14">
        <h2 className="text-4xl sm:text-5xl font-bold text-gray-800 mb-4">Recent Work</h2>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          A glimpse into some of my favorite captures - each telling a unique story
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-14">
        {points.map((p) => (
          <div key={p.title} className="text-center">
            <p.icon className="w-12 h-12 text-amber-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">{p.title}</h3>
            <p className="text-gray-600 leading-relaxed">{p.text}</p>
          </div>
        ))}
      </div>

      <div className="text-center">
        <Link
          to="/archive"
          className="inline-flex items-center space-x-2 bg-amber-500 hover:bg-amber-600 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-colors shadow-lg hover:shadow-xl"
        >
          <span>Explore the Rhythmic Archive</span>
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </div>
  </section>
);

export default Studio;