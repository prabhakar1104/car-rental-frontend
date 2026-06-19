import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import axios from "axios";
import { assets } from "../assets/assets";
import toast from "react-hot-toast";

const AICarRecommendation = () => {
  const [formData, setFormData] = useState({
    passengers: 1,
    budget: 5000,
    destination: "",
    pickupLocation: "",
    tripType: "City",
    luggage: "Medium",
    fuelPreference: "Any",
    transmission: "Any",
    acRequired: false,
  });

  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [expandedCard, setExpandedCard] = useState(null);

  const terrainTypes = [
    { value: "City", label: "City Roads", icon: "🏙️" },
    { value: "Highway", label: "Highway", icon: "🛣️" },
    { value: "Mountain", label: "Mountains/Hilly", icon: "⛰️" },
    { value: "Off-road", label: "Off-road", icon: "🏜️" },
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleTripTypeChange = (type) => {
    setFormData((prev) => ({
      ...prev,
      tripType: type,
    }));
  };

  const handleGetRecommendations = async (e) => {
    e.preventDefault();

    if (!formData.destination || !formData.pickupLocation) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      const backendUrl =
        import.meta.env.VITE_BASE_URL || "http://localhost:3000";
      console.log(
        "📡 Sending request to:",
        `${backendUrl}/api/recommendations/get`,
      );

      const response = await axios.post(
        `${backendUrl}/api/recommendations/get`,
        {
          passengers: parseInt(formData.passengers),
          budget: parseInt(formData.budget),
          destination: formData.destination,
          pickupLocation: formData.pickupLocation,
          tripType: formData.tripType,
          luggage: formData.luggage,
          fuelPreference: formData.fuelPreference,
          transmission:
            formData.transmission === "Any" ? null : formData.transmission,
          acRequired: formData.acRequired,
        },
        { timeout: 15000 }, // 15 second timeout
      );

      console.log("✅ API Response:", response.data);

      if (response.data.success) {
        setRecommendations(response.data.data);
        setShowResults(true);

        if (response.data.data.length === 0) {
          toast.error(
            "❌ No cars available matching your criteria. Try adjusting your budget or preferences.",
            {
              duration: 4000,
            },
          );
        } else {
          toast.success(
            `✨ Found ${response.data.data.length} perfect cars for you!`,
            { duration: 4000 },
          );
        }
      } else {
        throw new Error(
          response.data.message || "Failed to get recommendations",
        );
      }
    } catch (error) {
      console.error("❌ Recommendation error:", error);

      let errorMessage = "Failed to get recommendations";

      if (error.code === "ECONNABORTED") {
        errorMessage = "⏱️ Request timeout - Backend might be slow or offline";
      } else if (error.response?.status === 400) {
        errorMessage = "❌ Invalid input - Please check your entries";
      } else if (error.response?.status === 500) {
        errorMessage = "🔧 Server error - Backend might need restart";
      } else if (error.message === "Network Error") {
        errorMessage =
          "🌐 Cannot connect to server. Is it running on port 3000?";
      } else {
        errorMessage =
          error.response?.data?.message ||
          error.message ||
          "Unknown error occurred";
      }

      toast.error(errorMessage, { duration: 5000 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-gradient-to-b from-slate-50 to-white py-12 md:py-20">
      <div className="max-w-6xl mx-auto px-4 md:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-3">
            🤖 Smart Car Recommendations
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Tell us what you need, and our AI will recommend the perfect car for
            your journey
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-1"
          >
            <form
              onSubmit={handleGetRecommendations}
              className="bg-white rounded-2xl shadow-lg p-6 sticky top-24"
            >
              <h3 className="text-xl font-semibold text-gray-800 mb-6">
                Your Requirements
              </h3>

              {/* Passengers */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  👥 Number of Passengers
                </label>
                <input
                  type="number"
                  name="passengers"
                  value={formData.passengers}
                  onChange={handleInputChange}
                  min="1"
                  max="8"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Budget */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  💰 Daily Budget (₹)
                </label>
                <input
                  type="number"
                  name="budget"
                  value={formData.budget}
                  onChange={handleInputChange}
                  min="500"
                  step="500"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Pickup Location */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📍 Pickup Location
                </label>
                <input
                  type="text"
                  name="pickupLocation"
                  value={formData.pickupLocation}
                  onChange={handleInputChange}
                  placeholder="e.g., Delhi, Mumbai"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Destination */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🎯 Destination
                </label>
                <input
                  type="text"
                  name="destination"
                  value={formData.destination}
                  onChange={handleInputChange}
                  placeholder="e.g., Manali, Shimla"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Trip Type */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  🛣️ Trip Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {terrainTypes.map((terrain) => (
                    <button
                      key={terrain.value}
                      type="button"
                      onClick={() => handleTripTypeChange(terrain.value)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                        formData.tripType === terrain.value
                          ? "bg-blue-500 text-white shadow-md"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {terrain.icon} {terrain.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Luggage */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🎒 Luggage Capacity
                </label>
                <select
                  name="luggage"
                  value={formData.luggage}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Small">Small</option>
                  <option value="Medium">Medium</option>
                  <option value="Large">Large</option>
                </select>
              </div>

              {/* Fuel Preference */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ⛽ Fuel Type
                </label>
                <select
                  name="fuelPreference"
                  value={formData.fuelPreference}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Any">Any</option>
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="EV">Electric (EV)</option>
                </select>
              </div>

              {/* Transmission */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ⚙️ Transmission
                </label>
                <select
                  name="transmission"
                  value={formData.transmission}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Any">Any</option>
                  <option value="Automatic">Automatic</option>
                  <option value="Manual">Manual</option>
                </select>
              </div>

              {/* AC Required */}
              <div className="mb-6 flex items-center gap-3">
                <input
                  type="checkbox"
                  name="acRequired"
                  checked={formData.acRequired}
                  onChange={handleInputChange}
                  className="w-4 h-4 accent-blue-500 rounded"
                />
                <label className="text-sm font-medium text-gray-700">
                  ❄️ AC Required
                </label>
              </div>

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="animate-spin">⏳</span> Finding best
                    cars...
                  </span>
                ) : (
                  "🔍 Get Recommendations"
                )}
              </motion.button>
            </form>
          </motion.div>

          {/* Results Section */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-2"
          >
            <AnimatePresence mode="wait">
              {!showResults ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center text-center bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-12 border-2 border-dashed border-blue-200"
                >
                  <div className="text-6xl mb-4">🚗</div>
                  <h3 className="text-2xl font-semibold text-gray-700 mb-2">
                    Fill in your requirements
                  </h3>
                  <p className="text-gray-600">
                    Submit your preferences to get personalized car
                    recommendations
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="space-y-4"
                >
                  {recommendations.length === 0 ? (
                    <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-8 text-center">
                      <p className="text-xl text-yellow-800">
                        😔 No cars available matching your criteria
                      </p>
                      <p className="text-yellow-700 mt-2">
                        Try adjusting your budget or preferences
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded mb-4">
                        <p className="text-green-800 font-semibold">
                          ✨ Top {recommendations.length} Recommended Cars
                        </p>
                      </div>

                      {recommendations.map((car, index) => (
                        <motion.div
                          key={car.carId}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          onClick={() =>
                            setExpandedCard(
                              expandedCard === car.carId ? null : car.carId,
                            )
                          }
                          className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all cursor-pointer border-l-4 border-blue-500 overflow-hidden"
                        >
                          {/* Card Header */}
                          <div className="p-5">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="text-lg font-bold text-gray-800">
                                    {car.brand} {car.model}
                                  </h3>
                                  <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full font-semibold">
                                    #{index + 1}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-600">
                                  {car.category} • {car.year}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-2xl font-bold text-blue-600">
                                  {Math.round(car.recommendationScore)}
                                </p>
                                <p className="text-xs text-gray-500">Score</p>
                              </div>
                            </div>

                            {/* Quick Info */}
                            <div className="grid grid-cols-3 gap-2 mb-3">
                              <div className="bg-gray-50 p-2 rounded text-center">
                                <p className="text-xs text-gray-600">
                                  Price/Day
                                </p>
                                <p className="font-bold text-gray-800">
                                  ₹{car.pricePerDay}
                                </p>
                              </div>
                              <div className="bg-gray-50 p-2 rounded text-center">
                                <p className="text-xs text-gray-600">Seating</p>
                                <p className="font-bold text-gray-800">
                                  {car.seating_capacity} Persons
                                </p>
                              </div>
                              <div className="bg-gray-50 p-2 rounded text-center">
                                <p className="text-xs text-gray-600">Rating</p>
                                <p className="font-bold text-yellow-600">
                                  ⭐ {car.rating}/5
                                </p>
                              </div>
                            </div>

                            {/* Reason */}
                            <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded-lg mb-3">
                              <span className="font-semibold">
                                Why this car?{" "}
                              </span>
                              {car.reason}
                            </p>

                            {/* Expand Button */}
                            <motion.button
                              type="button"
                              className="text-blue-600 text-sm font-semibold flex items-center gap-1"
                              animate={{
                                rotate: expandedCard === car.carId ? 180 : 0,
                              }}
                            >
                              View Details ▼
                            </motion.button>
                          </div>

                          {/* Expanded Details */}
                          <AnimatePresence>
                            {expandedCard === car.carId && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                className="border-t border-gray-200 bg-gray-50 px-5 py-4"
                              >
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <p className="text-xs text-gray-600 mb-1">
                                      Fuel Type
                                    </p>
                                    <p className="font-semibold text-gray-800">
                                      {car.fule_type}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-600 mb-1">
                                      Transmission
                                    </p>
                                    <p className="font-semibold text-gray-800">
                                      {car.transmission}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-600 mb-1">
                                      Luggage Capacity
                                    </p>
                                    <p className="font-semibold text-gray-800">
                                      {car.luggage_capacity}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-600 mb-1">
                                      Ground Clearance
                                    </p>
                                    <p className="font-semibold text-gray-800">
                                      {car.ground_clearance}mm
                                    </p>
                                  </div>
                                </div>

                                <div className="mt-4 pt-4 border-t border-gray-200">
                                  <motion.button
                                    type="button"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="w-full py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:shadow-lg transition-all"
                                  >
                                    Book This Car 🚗
                                  </motion.button>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      ))}
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AICarRecommendation;
