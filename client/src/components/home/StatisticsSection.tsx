
import { Activity, Users, Calendar, Clock } from 'lucide-react';

const statistics = [
  {
    icon: Users,
    value: '4.5M',
    label: 'Lives Saved',
    description: 'With the help of our donors',
  },
  {
    icon: Calendar,
    value: '38K',
    label: 'Blood Donations',
    description: 'Collected monthly',
  },
  {
    icon: Activity,
    value: '98%',
    label: 'Hospitals Served',
    description: 'Across the country',
  },
  {
    icon: Clock,
    value: '24/7',
    label: 'Emergency Service',
    description: 'Always available',
  },
];

const StatisticsSection = () => {
  return (
    <section className="py-16 bg-crimson-600 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold">Our Impact</h2>
          <p className="mt-4 text-lg text-white/80 max-w-3xl mx-auto">
            Every donation makes a difference. Here's the impact we're making together.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {statistics.map((stat, index) => (
            <div key={index} className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20 hover:bg-white/20 transition-colors duration-300">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-white/20 mx-auto mb-4">
                <stat.icon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-3xl font-bold text-center">{stat.value}</h3>
              <p className="text-xl font-semibold text-center mt-2">{stat.label}</p>
              <p className="text-center text-white/80 mt-1">{stat.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatisticsSection;
