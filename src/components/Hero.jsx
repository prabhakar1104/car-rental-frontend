import React from "react";
import { assets } from "../assets/assets";
import { useAppContext } from "../context/AppContext";
import { motion } from "motion/react";

const Hero = () => {
  const { navigate } = useAppContext();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="h-screen flex flex-col items-center 
    justify-center gap-14 bg-light text-center"
    >
      <motion.h1
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="text-4xl md:text-5xl font-semibold"
      >
        {" "}
        Luxury cars on Rent
      </motion.h1>

      {/* Search button — directly navigates to search page */}
      <motion.button
        type="button"
        onClick={() => navigate("/search")}
        initial={{ scale: 0.95, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="flex items-center justify-center gap-3 px-8 py-4
         rounded-full w-full max-w-80 md:max-w-xl
          bg-white shadow-[0px_8px_20px_rgba(0,0,0,0.1)]
          cursor-pointer text-gray-600 hover:text-gray-800
          border border-borderColor"
      >
        <img src={assets.search_icon} alt="" className="w-5 h-5" />
        <span className="text-base md:text-lg">
          Search for car availability
        </span>
      </motion.button>

      <motion.img
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        src={assets.main_car}
        alt="car"
        className="max-h-74"
      />
    </motion.div>
  );
};

export default Hero;
