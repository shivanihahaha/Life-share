
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const testimonials = [
  {
    quote: "I've been donating blood for years, and LifeShare has made the process easier than ever. The app reminders and quick scheduling are fantastic.",
    name: "Sarah Johnson",
    title: "Regular Donor",
    avatar: "SJ",
  },
  {
    quote: "After receiving blood during my surgery, I became a donor myself. LifeShare's eligibility checker helped me know when I could start donating.",
    name: "Michael Chen",
    title: "Recipient & Donor",
    avatar: "MC",
  },
  {
    quote: "The blood my daughter received saved her life. I'm forever grateful to the donors and to LifeShare for making the donation process so accessible.",
    name: "Jessica Matthews",
    title: "Parent of Recipient",
    avatar: "JM",
  },
];

const TestimonialsSection = () => {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">What Our Community Says</h2>
          <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">
            Hear from donors and recipients about their experiences with blood donation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center">
                  <div className="mb-4">
                    <Avatar className="h-16 w-16 border-2 border-crimson-100">
                      <AvatarFallback className="bg-crimson-100 text-crimson-600">
                        {testimonial.avatar}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <blockquote className="text-center italic text-gray-600 mb-4">
                    "{testimonial.quote}"
                  </blockquote>
                  <div className="text-center">
                    <p className="font-semibold text-gray-900">{testimonial.name}</p>
                    <p className="text-sm text-gray-500">{testimonial.title}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
