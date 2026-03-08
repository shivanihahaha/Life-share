
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const CTA = () => {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-crimson-50 rounded-2xl overflow-hidden shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="p-8 md:p-12 flex flex-col justify-center">
              <h2 className="text-3xl font-bold text-gray-900 leading-tight">
                Ready to make a difference?
              </h2>
              <p className="mt-4 text-lg text-gray-600">
                Your donation can save up to three lives. Schedule an appointment today or find a donation center near you.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
                <Button className="bg-crimson-600 hover:bg-crimson-700 text-white">
                  <Link to="/donate">Donate Now</Link>
                </Button>
                <Button variant="outline" className="border-crimson-600 text-crimson-600 hover:bg-crimson-50">
                  <Link to="/centers">Find Centers</Link>
                </Button>
              </div>
            </div>
            <div className="hidden md:block">
              <img 
                src="https://images.unsplash.com/photo-1579154392429-0e6b4e850ad2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                alt="Blood Donation" 
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
