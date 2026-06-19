import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import axios from "axios";
import toast from "react-hot-toast";
import LocationPicker from "../components/LocationPicker";
import { useAppContext } from "../context/AppContext";

// Professional SVG Icons instead of emojis
import {
  CalendarIcon,
  MapPinIcon,
  UserGroupIcon,
  CurrencyRupeeIcon,
  WrenchScrewdriverIcon,
  FireIcon,
  BoltIcon,
  TruckIcon,
  AcademicCapIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

const SearchAvailability = () => {
  const { pickupDate, setPickupDate, returnDate, setReturnDate, navigate } =
    useAppContext();

  const [pickupLocation, setPickupLocation] = useState("");
  const [activeTab, setActiveTab] = useState("search"); // "search" | "ai"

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
    { value: "City", label: "City Roads" },
    { value: "Highway", label: "Highway" },
    { value: "Mountain", label: "Mountains/Hilly" },
    { value: "Off-road", label: "Off-road" },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(
      "/cars?pickupLocation=" +
        pickupLocation +
        "&pickupDate=" +
        pickupDate +
        "&returnDate=" +
        returnDate,
    );
  };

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
        { timeout: 15000 },
      );

      if (response.data.success) {
        setRecommendations(response.data.data);
        setShowResults(true);

        if (response.data.data.length === 0) {
          toast.error(
            "No vehicles match your criteria. Consider adjusting your budget or preferences.",
            { duration: 4000 }
          );
        } else {
          toast.success(
            `Found ${response.data.data.length} suitable vehicles`,
            { duration: 4000 }
          );
        }
      } else {
        throw new Error(
          response.data.message || "Failed to fetch recommendations"
        );
      }
    } catch (error) {
      console.error("Recommendation error:", error);
      
      let errorMessage = "Unable to fetch recommendations";
      if (error.response?.status === 400) {
        errorMessage = "Invalid input parameters";
      } else if (error.response?.status === 500) {
        errorMessage = "Server error. Please try again later.";
      } else if (error.code === "ECONNABORTED") {
        errorMessage = "Request timeout. Server may be unresponsive.";
      } else if (error.message === "Network Error") {
        errorMessage = "Network error. Please check your connection.";
      } else {
        errorMessage = error.response?.data?.message || error.message || "An unexpected error occurred";
      }
      toast.error(errorMessage, { duration: 5000 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-3 tracking-tight">
            Vehicle Availability
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Search available vehicles or utilize our AI-powered recommendation
            engine for personalized suggestions
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-8 justify-center bg-white p-1 rounded-lg shadow-sm max-w-md mx-auto border border-gray-200">
          <button
            onClick={() => setActiveTab("search")}
            className={`flex-1 px-6 py-2.5 rounded-md text-sm font-medium transition-all ${
              activeTab === "search"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            Quick Search
          </button>
          <button
            onClick={() => setActiveTab("ai")}
            className={`flex-1 px-6 py-2.5 rounded-md text-sm font-medium transition-all ${
              activeTab === "ai"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            AI Recommendations
          </button>
        </div>

        {/* Quick Search Panel */}
        {activeTab === "search" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-xl shadow-lg border border-gray-200 p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <CalendarIcon className="w-6 h-6 text-blue-600" />
              <h2 className="text-2xl font-semibold text-gray-900">
                Search by Date
              </h2>
            </div>

            <form onSubmit={handleSearch} className="space-y-6">
              <LocationPicker
                location={pickupLocation}
                setLocation={setPickupLocation}
                label="Pickup Location"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="pickup-date"
                    className="block text-sm font-medium text-gray-700 mb-1.5"
                  >
                    Pickup Date
                  </label>
                  <input
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    type="date"
                    id="pickup-date"
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="return-date"
                    className="block text-sm font-medium text-gray-700 mb-1.5"
                  >
                    Return Date
                  </label>
                  <input
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    type="date"
                    id="return-date"
                    min={pickupDate || new Date().toISOString().split("T")[0]}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm hover:shadow"
              >
                Search Available Vehicles
              </button>
            </form>
          </motion.div>
        )}

        {/* AI Recommendations Panel */}
        {activeTab === "ai" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Form Sidebar */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 sticky top-24">
                  <div className="flex items-center gap-3 mb-6">
                    <AcademicCapIcon className="w-6 h-6 text-blue-600" />
                    <h3 className="text-xl font-semibold text-gray-900">
                      Requirements
                    </h3>
                  </div>

                  <form onSubmit={handleGetRecommendations} className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Passengers
                      </label>
                      <input
                        type="number"
                        name="passengers"
                        value={formData.passengers}
                        onChange={handleInputChange}
                        min="1"
                        max="8"
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Daily Budget (₹)
                      </label>
                      <input
                        type="number"
                        name="budget"
                        value={formData.budget}
                        onChange={handleInputChange}
                        min="500"
                        step="500"
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Pickup Location
                      </label>
                      <input
                        type="text"
                        name="pickupLocation"
                        value={formData.pickupLocation}
                        onChange={handleInputChange}
                        placeholder="e.g., Delhi, Mumbai"
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Destination
                      </label>
                      <input
                        type="text"
                        name="destination"
                        value={formData.destination}
                        onChange={handleInputChange}
                        placeholder="e.g., Manali, Shimla"
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Trip Type
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {terrainTypes.map((terrain) => (
                          <button
                            key={terrain.value}
                            type="button"
                            onClick={() => handleTripTypeChange(terrain.value)}
                            className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                              formData.tripType === terrain.value
                                ? "bg-blue-600 text-white shadow-sm"
                                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                            }`}
                          >
                            {terrain.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Luggage Capacity
                      </label>
                      <select
                        name="luggage"
                        value={formData.luggage}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-white"
                      >
                        <option value="Small">Small</option>
                        <option value="Medium">Medium</option>
                        <option value="Large">Large</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Fuel Type
                      </label>
                      <select
                        name="fuelPreference"
                        value={formData.fuelPreference}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-white"
                      >
                        <option value="Any">Any</option>
                        <option value="Petrol">Petrol</option>
                        <option value="Diesel">Diesel</option>
                        <option value="EV">Electric (EV)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Transmission
                      </label>
                      <select
                        name="transmission"
                        value={formData.transmission}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-white"
                      >
                        <option value="Any">Any</option>
                        <option value="Automatic">Automatic</option>
                        <option value="Manual">Manual</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <input
                        type="checkbox"
                        name="acRequired"
                        checked={formData.acRequired}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label className="text-sm font-medium text-gray-700">
                        Air Conditioning Required
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm hover:shadow disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <span className="flex items-center justify-center gap-2">
                          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          Processing...
                        </span>
                      ) : (
                        "Get Recommendations"
                      )}
                    </button>
                  </form>
                </div>
              </div>

              {/* Results Area */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 min-h-[500px]">
                  <AnimatePresence mode="wait">
                    {!showResults ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        exit={{ opacity: 0 }}
                        className="h-full flex flex-col items-center justify-center text-center py-16"
                      >
                        <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                          <AcademicCapIcon className="w-10 h-10 text-blue-600" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-700 mb-2">
                          AI Recommendation Engine
                        </h3>
                        <p className="text-gray-600 max-w-sm">
                          Submit your requirements to receive personalized
                          vehicle recommendations based on your preferences
                        </p>
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="space-y-4"
                      >
                        {recommendations.length === 0 ? (
                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
                            <p className="text-lg font-medium text-yellow-800">
                              No vehicles match your criteria
                            </p>
                            <p className="text-yellow-700 mt-2">
                              Consider adjusting your budget or preferences
                            </p>
                          </div>
                        ) : (
                          <>
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                              <p className="text-blue-800 font-medium">
                                Terrain Filter: {formData.tripType} • 
                                Destination: {formData.destination}
                              </p>
                              <p className="text-blue-700 text-sm mt-1">
                                Displaying {recommendations.length} suitable vehicles
                              </p>
                            </div>

                            {recommendations.map((car, index) => (
                              <motion.div
                                key={car.carId}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.08 }}
                                className="border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                              >
                                <div
                                  className="p-5 cursor-pointer"
                                  onClick={() =>
                                    setExpandedCard(
                                      expandedCard === car.carId ? null : car.carId
                                    )
                                  }
                                >
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <div className="flex items-center gap-3">
                                        <h4 className="text-lg font-bold text-gray-900">
                                          {car.brand} {car.model}
                                        </h4>
                                        <span className="bg-blue-100 text-blue-700 text-xs px-2.5 py-0.5 rounded-full font-medium">
                                          #{index + 1}
                                        </span>
                                      </div>
                                      <p className="text-sm text-gray-500 mt-0.5">
                                        {car.category} • {car.year}
                                      </p>
                                    </div>
                                    <div className="text-right">
                                      <p className="text-xl font-bold text-blue-600">
                                        {Math.round(car.recommendationScore)}%
                                      </p>
                                      <p className="text-xs text-gray-500">Match</p>
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-3 gap-3 mt-3 mb-3">
                                    <div className="bg-gray-50 p-2 rounded text-center">
                                      <p className="text-xs text-gray-500">Daily Rate</p>
                                      <p className="font-bold text-gray-900">
                                        ₹{car.pricePerDay}
                                      </p>
                                    </div>
                                    <div className="bg-gray-50 p-2 rounded text-center">
                                      <p className="text-xs text-gray-500">Seating</p>
                                      <p className="font-bold text-gray-900">
                                        {car.seating_capacity}
                                      </p>
                                    </div>
                                    <div className="bg-gray-50 p-2 rounded text-center">
                                      <p className="text-xs text-gray-500">Rating</p>
                                      <p className="font-bold text-gray-900">
                                        {car.rating}/5
                                      </p>
                                    </div>
                                  </div>

                                  <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded-lg">
                                    <span className="font-semibold">Recommendation:</span>{" "}
                                    {car.reason}
                                  </p>

                                  <div className="mt-3 flex items-center text-blue-600 text-sm font-medium">
                                    {expandedCard === car.carId ? (
                                      <ChevronUpIcon className="w-5 h-5" />
                                    ) : (
                                      <ChevronDownIcon className="w-5 h-5" />
                                    )}
                                    <span className="ml-1">Details</span>
                                  </div>
                                </div>

                                <AnimatePresence>
                                  {expandedCard === car.carId && (
                                    <motion.div
                                      initial={{ height: 0, opacity: 0 }}
                                      animate={{ height: "auto", opacity: 1 }}
                                      exit={{ height: 0, opacity: 0 }}
                                      transition={{ duration: 0.25 }}
                                      className="border-t border-gray-200 bg-gray-50 px-5 py-4"
                                    >
                                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        <div>
                                          <p className="text-xs text-gray-500">Fuel Type</p>
                                          <p className="font-medium text-gray-900">
                                            {car.fule_type}
                                          </p>
                                        </div>
                                        <div>
                                          <p className="text-xs text-gray-500">Transmission</p>
                                          <p className="font-medium text-gray-900">
                                            {car.transmission}
                                          </p>
                                        </div>
                                        <div>
                                          <p className="text-xs text-gray-500">Luggage</p>
                                          <p className="font-medium text-gray-900">
                                            {car.luggage_capacity}
                                          </p>
                                        </div>
                                        <div>
                                          <p className="text-xs text-gray-500">AC</p>
                                          <p className="font-medium text-gray-900">
                                            {car.ac_available ? "Available" : "Not Available"}
                                          </p>
                                        </div>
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
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default SearchAvailability;