
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Users } from 'lucide-react';

const Hero = () => {
  return (
    <div className="bg-gradient-to-r from-crimson-600 to-crimson-800 text-white overflow-hidden relative">
      {/* Animated Background Elements */}
      <motion.div
        animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"
      />
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.15, 0.1] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute bottom-0 left-0 w-80 h-80 bg-crimson-400/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="space-y-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full border border-white/20"
            >
              <Heart className="h-4 w-4 text-red-200 fill-red-200" />
              <span className="text-sm font-medium tracking-wide">Save 3 Lives Today</span>
            </motion.div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight tracking-tight">
              Give the <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-200 to-white">Gift of Life</span>
            </h1>
            <p className="text-xl md:text-2xl font-light opacity-90 leading-relaxed max-w-xl">
              Your blood donation can save up to three lives. Join our community of everyday heroes and make a tangible difference.
            </p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 pt-4"
            >
              <Button size="lg" className="bg-white text-crimson-700 hover:bg-gray-100 hover:scale-[1.02] transition-transform shadow-lg hover:shadow-xl text-lg h-14 px-8">
                <Link to="/donate" className="flex items-center">
                  Donate Now
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-white/40 text-white hover:bg-white/10 hover:border-white transition-all text-lg h-14 px-8 backdrop-blur-sm">
                <Link to="/eligibility" className="flex items-center">
                  Check Eligibility
                </Link>
              </Button>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="hidden lg:block relative"
          >
            <div className="relative inline-block w-full perspective-1000">
              <img
                src="https://images.unsplash.com/photo-1579154204601-01588f351e67?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                alt="Person Donating Blood"
                className="rounded-2xl shadow-2xl w-full object-cover h-[500px]"
              />
              {/* Floating Stat Card */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="absolute -bottom-8 -left-8 bg-background border border-border shadow-2xl rounded-xl p-6 flex items-center gap-4 dark:bg-card"
              >
                <div className="bg-crimson-100 dark:bg-crimson-900/30 p-3 rounded-full">
                  <Users className="h-8 w-8 text-crimson-600 dark:text-crimson-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-foreground">10,000+</p>
                  <p className="text-sm text-muted-foreground font-medium">Active Donors</p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
