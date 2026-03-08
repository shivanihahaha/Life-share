
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Users, Award, Droplet, Phone, Mail } from "lucide-react";
import { Link } from "react-router-dom";

const About = () => {
  return (
    <Layout>
      <div className="py-10 md:py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-3xl font-bold text-gray-900">About LifeShare</h1>
            <p className="mt-4 text-gray-600 max-w-3xl mx-auto">
              LifeShare is dedicated to connecting blood donors with those in need, 
              ensuring a stable and sufficient blood supply for hospitals and medical facilities.
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-md overflow-hidden mb-16">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="p-8 md:p-12 flex flex-col justify-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h2>
                <p className="text-gray-700 mb-6">
                  At LifeShare, our mission is to enhance lives by connecting blood donors 
                  with those in need. We're committed to maintaining a safe, efficient, and 
                  accessible blood donation system that ensures critical medical care 
                  is always available to those who need it most.
                </p>
                <p className="text-gray-700">
                  We believe in the power of community and the difference one person can make. 
                  Every blood donation helps save lives, and we're here to make that process 
                  as simple and rewarding as possible.
                </p>
              </div>
              <div className="hidden md:block">
                <img 
                  src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                  alt="Medical professionals with blood bags" 
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">Our Core Values</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: Heart,
                  title: "Compassion",
                  description: "We operate with empathy and kindness, recognizing the vital importance of our mission to those in need."
                },
                {
                  icon: Users,
                  title: "Community",
                  description: "We believe in the collective power of individuals to create positive change through blood donation."
                },
                {
                  icon: Award,
                  title: "Excellence",
                  description: "We maintain the highest standards in every aspect of our operations, from donor care to blood handling."
                },
                {
                  icon: Droplet,
                  title: "Integrity",
                  description: "We act with honesty and transparency, building trust with donors, recipients, and healthcare partners."
                }
              ].map((value, index) => (
                <Card key={index}>
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-crimson-100 rounded-full flex items-center justify-center mb-4 mx-auto">
                      <value.icon className="h-6 w-6 text-crimson-600" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{value.title}</h3>
                    <p className="text-gray-600">{value.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="bg-crimson-50 rounded-xl p-8 md:p-12 mb-16">
            <div className="text-center mb-10">
              <h2 className="text-2xl font-bold text-gray-900">The Impact of Blood Donation</h2>
              <p className="mt-4 text-gray-700 max-w-3xl mx-auto">
                Every two seconds, someone in the country needs blood. A single donation can save up to three lives.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  stat: "4.5 Million",
                  description: "Lives saved annually through blood donations"
                },
                {
                  stat: "32,000",
                  description: "Pints of blood used daily in hospitals"
                },
                {
                  stat: "38%",
                  description: "Of the population eligible to donate"
                }
              ].map((item, index) => (
                <div key={index} className="bg-white rounded-lg p-6 text-center shadow-sm">
                  <p className="text-3xl font-bold text-crimson-600 mb-2">{item.stat}</p>
                  <p className="text-gray-700">{item.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">Get In Touch</h2>
            <div className="bg-white rounded-lg shadow-md p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xl font-semibold mb-4">Contact Information</h3>
                  <div className="space-y-4">
                    <div className="flex items-start">
                      <Phone className="h-5 w-5 mr-3 mt-0.5 text-crimson-600" />
                      <div>
                        <p className="font-medium">Phone</p>
                        <p className="text-gray-600">+1 (888) 123-4567</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Mail className="h-5 w-5 mr-3 mt-0.5 text-crimson-600" />
                      <div>
                        <p className="font-medium">Email</p>
                        <p className="text-gray-600">contact@lifeshare.com</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6">
                    <h3 className="text-xl font-semibold mb-4">Follow Us</h3>
                    <div className="flex space-x-4">
                      <a href="#" className="text-gray-500 hover:text-crimson-600">
                        <span className="sr-only">Facebook</span>
                        <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
                        </svg>
                      </a>
                      <a href="#" className="text-gray-500 hover:text-crimson-600">
                        <span className="sr-only">Twitter</span>
                        <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                        </svg>
                      </a>
                      <a href="#" className="text-gray-500 hover:text-crimson-600">
                        <span className="sr-only">Instagram</span>
                        <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-4">Join Our Mission</h3>
                  <p className="text-gray-700 mb-6">
                    Whether you're interested in donating blood, volunteering at a donation center, 
                    or organizing a blood drive, we'd love to have you join our mission to save lives.
                  </p>
                  <div className="space-y-4">
                    <Button className="w-full bg-crimson-600 hover:bg-crimson-700">
                      <Link to="/donate">Schedule a Donation</Link>
                    </Button>
                    <Button variant="outline" className="w-full border-crimson-600 text-crimson-600 hover:bg-crimson-50">
                      Volunteer Opportunities
                    </Button>
                    <Button variant="outline" className="w-full border-crimson-600 text-crimson-600 hover:bg-crimson-50">
                      Organize a Blood Drive
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default About;
