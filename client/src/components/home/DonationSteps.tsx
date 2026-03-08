
import { CheckCircle, Clock, Heart, MapPin } from 'lucide-react';

const steps = [
  {
    icon: CheckCircle,
    title: 'Check Eligibility',
    description: 'Answer a few questions to see if you\'re eligible to donate blood. Most healthy adults can donate.',
  },
  {
    icon: MapPin,
    title: 'Find a Donation Center',
    description: 'Locate a blood donation center or blood drive near you using our map search function.',
  },
  {
    icon: Clock,
    title: 'Schedule Appointment',
    description: 'Book a convenient time for your donation. The entire process takes only about an hour.',
  },
  {
    icon: Heart,
    title: 'Donate and Save Lives',
    description: 'Give blood and save up to three lives with a single donation. Track your impact in your profile.',
  },
];

const DonationSteps = () => {
  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">How Blood Donation Works</h2>
          <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">
            The blood donation process is simple and straightforward. Follow these steps to become a lifesaver.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="bg-white rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow duration-300">
              <div className="w-12 h-12 bg-crimson-100 rounded-full flex items-center justify-center mb-4 mx-auto">
                <step.icon className="h-6 w-6 text-crimson-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 text-center mb-2">{step.title}</h3>
              <p className="text-gray-600 text-center">{step.description}</p>
              <div className="text-center mt-4">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-crimson-600 text-white font-semibold">
                  {index + 1}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DonationSteps;
