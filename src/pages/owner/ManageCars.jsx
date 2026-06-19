import React, { useEffect, useState } from "react";
import { assets } from "../../assets/assets";
import Title from "../../components/owner/Title";
import { useAppContext } from "../../context/AppContext";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "motion/react";
import LocationPicker from "../../components/LocationPicker";

const ManageCars = () => {
  const { isOwner, axios, formatCurrency, isSignedIn } = useAppContext();

  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingCar, setEditingCar] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editImage, setEditImage] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const fectchOwnerCars = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/api/owner/cars");
      console.log("✅ Owner cars fetched:", data);
      if (data.success) {
        setCars(data.cars);
      } else {
        console.error("❌ Error fetching cars:", data.message);
        toast.error(data.message);
      }
    } catch (error) {
      console.error("❌ Car fetch error:", error);
      toast.error(error.message || "Failed to fetch cars");
    } finally {
      setLoading(false);
    }
  };

  const toggleAvailability = async (carId) => {
    try {
      const { data } = await axios.post("/api/owner/toggle-car", { carId });
      if (data.success) {
        toast.success(data.message);
        fectchOwnerCars();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Toggle error:", error);
      toast.error(error.message || "Failed to toggle car availability");
    }
  };

  const deleteCar = async (carId) => {
    try {
      const confirm = window.confirm(
        "Are you sure your want to delete this car?",
      );
      if (!confirm) return null;

      const { data } = await axios.post("/api/owner/delete-car", { carId });
      if (data.success) {
        toast.success(data.message);
        fectchOwnerCars();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error(error.message || "Failed to delete car");
    }
  };

  const openEditModal = (car) => {
    setEditingCar({ ...car });
    setEditImage(null);
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditingCar(null);
    setEditImage(null);
  };

  const updateCarDetails = async (e) => {
    e.preventDefault();
    if (!editingCar) return;

    setIsUpdating(true);
    try {
      const formData = new FormData();
      formData.append("carId", editingCar._id);
      formData.append("carData", JSON.stringify(editingCar));

      if (editImage) {
        formData.append("image", editImage);
      }

      const { data } = await axios.post("/api/owner/update-car", formData);

      if (data.success) {
        toast.success(data.message);
        closeEditModal();
        fectchOwnerCars();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Update error:", error);
      toast.error(error.message || "Failed to update car");
    } finally {
      setIsUpdating(false);
    }
  };

  useEffect(() => {
    if (isOwner && isSignedIn) {
      fectchOwnerCars();
    }
  }, [isOwner, isSignedIn]);

  return (
    <div className="px-4 pt-10 md:px w-full">
      <Title
        title="Manage Cars"
        subTitle="View all listed cars, update their
      details, or remove them from the booking plateform."
      />

      <div className="max-w-3xl w-full rounded-md overflow-hidden border border-borderColor mt-6">
        <table className="w-full border-collapse text-left text-sm text-gray-600">
          <thead className="text-gray-500">
            <tr>
              <th className="p-3 font-medium">Car</th>
              <th className="p-3 font-medium max-md:hidden">Category</th>
              <th className="p-3 font-medium">Price</th>
              <th className="p-3 font-medium max-md:hidden">Status</th>
              <th className="p-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {cars.map((car, index) => (
              <tr key={index} className="border-t border-borderColor">
                <td className="p-3 flex item-center gap-3">
                  <img
                    src={car.image}
                    alt=""
                    className="h-12 w-12 aspect-square rounded-md object-cover"
                  />
                  <div className="max-md:hidden">
                    <p className="font-medium">
                      {car.brand} {car.model}
                    </p>
                    <p className="text-xs text-gray-500">
                      {car.seating_capacity} . {car.transmission}
                    </p>
                  </div>
                </td>

                <td className="p-3 max-md:hidden">{car.category}</td>
                <td className="p-3">{formatCurrency(car.pricePerDay)}/day</td>

                <td className="p-3 max-md:hidden">
                  <span
                    className={`px-3 py-1 rounded-full text-xs ${car.isAvailable ? "bg-green-100 text-green-500" : "bg-red-100 text-red-500"}`}
                  >
                    {car.isAvailable ? "Available" : "Unavailable"}
                  </span>
                </td>

                <td className="flex item-center p-3 gap-2">
                  <button
                    onClick={() => openEditModal(car)}
                    className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition"
                    title="Edit Car"
                  >
                    Edit
                  </button>

                  <img
                    onClick={() => toggleAvailability(car._id)}
                    src={
                      car.isAvailable ? assets.eye_close_icon : assets.eye_icon
                    }
                    alt=""
                    className="cursor-pointer"
                    title={
                      car.isAvailable ? "Make Unavailable" : "Make Available"
                    }
                  />

                  <img
                    onClick={() => deleteCar(car._id)}
                    src={assets.delete_icon}
                    alt=""
                    className="cursor-pointer"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {showEditModal && editingCar && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={closeEditModal}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">Edit Car Details</h2>
                  <button
                    onClick={closeEditModal}
                    className="text-gray-500 hover:text-gray-700 text-2xl"
                  >
                    ×
                  </button>
                </div>

                <form onSubmit={updateCarDetails} className="space-y-5">
                  {/* Car Image */}
                  <div className="flex items-center gap-4">
                    <label htmlFor="edit-image">
                      <img
                        src={
                          editImage
                            ? URL.createObjectURL(editImage)
                            : editingCar.image
                        }
                        alt="car"
                        className="h-16 w-16 rounded cursor-pointer object-cover"
                      />
                      <input
                        type="file"
                        id="edit-image"
                        accept="image/*"
                        hidden
                        onChange={(e) => setEditImage(e.target.files[0])}
                      />
                    </label>
                    <p className="text-sm text-gray-600">
                      Click to update car image
                    </p>
                  </div>

                  {/* Brand & Model */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col">
                      <label className="text-sm font-medium mb-1">Brand</label>
                      <input
                        type="text"
                        placeholder="e.g. BMW"
                        className="px-3 py-2 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                        value={editingCar.brand}
                        onChange={(e) =>
                          setEditingCar({
                            ...editingCar,
                            brand: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="flex flex-col">
                      <label className="text-sm font-medium mb-1">Model</label>
                      <input
                        type="text"
                        placeholder="e.g. X5"
                        className="px-3 py-2 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                        value={editingCar.model}
                        onChange={(e) =>
                          setEditingCar({
                            ...editingCar,
                            model: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  {/* Year, Price, Category */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="flex flex-col">
                      <label className="text-sm font-medium mb-1">Year</label>
                      <input
                        type="number"
                        className="px-3 py-2 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                        value={editingCar.year}
                        onChange={(e) =>
                          setEditingCar({ ...editingCar, year: e.target.value })
                        }
                      />
                    </div>

                    <div className="flex flex-col">
                      <label className="text-sm font-medium mb-1">
                        Daily Price (₹)
                      </label>
                      <input
                        type="number"
                        className="px-3 py-2 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                        value={editingCar.pricePerDay}
                        onChange={(e) =>
                          setEditingCar({
                            ...editingCar,
                            pricePerDay: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="flex flex-col">
                      <label className="text-sm font-medium mb-1">
                        Category
                      </label>
                      <select
                        className="px-3 py-2 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                        value={editingCar.category}
                        onChange={(e) =>
                          setEditingCar({
                            ...editingCar,
                            category: e.target.value,
                          })
                        }
                      >
                        <option value="">Select category</option>
                        <option value="Sedan">Sedan</option>
                        <option value="SUV">SUV</option>
                        <option value="Van">Van</option>
                        <option value="Hatchback">Hatchback</option>
                        <option value="MUV">MUV</option>
                        <option value="Compact">Compact</option>
                      </select>
                    </div>
                  </div>

                  {/* Transmission, Fuel Type, Seating */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="flex flex-col">
                      <label className="text-sm font-medium mb-1">
                        Transmission
                      </label>
                      <select
                        className="px-3 py-2 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                        value={editingCar.transmission}
                        onChange={(e) =>
                          setEditingCar({
                            ...editingCar,
                            transmission: e.target.value,
                          })
                        }
                      >
                        <option value="">Select transmission</option>
                        <option value="Automatic">Automatic</option>
                        <option value="Manual">Manual</option>
                        <option value="Semi-Automatic">Semi-Automatic</option>
                      </select>
                    </div>

                    <div className="flex flex-col">
                      <label className="text-sm font-medium mb-1">
                        Fuel Type
                      </label>
                      <select
                        className="px-3 py-2 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                        value={editingCar.fule_type}
                        onChange={(e) =>
                          setEditingCar({
                            ...editingCar,
                            fule_type: e.target.value,
                          })
                        }
                      >
                        <option value="">Select fuel type</option>
                        <option value="Petrol">Petrol</option>
                        <option value="Diesel">Diesel</option>
                        <option value="Gas">Gas</option>
                        <option value="Electric">Electric</option>
                        <option value="Hybrid">Hybrid</option>
                      </select>
                    </div>

                    <div className="flex flex-col">
                      <label className="text-sm font-medium mb-1">
                        Seating Capacity
                      </label>
                      <input
                        type="number"
                        className="px-3 py-2 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                        value={editingCar.seating_capacity}
                        onChange={(e) =>
                          setEditingCar({
                            ...editingCar,
                            seating_capacity: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex flex-col">
                    <label className="text-sm font-medium mb-1">Location</label>
                    <LocationPicker
                      location={editingCar.location}
                      setLocation={(newLocation) =>
                        setEditingCar({ ...editingCar, location: newLocation })
                      }
                      label=""
                    />
                  </div>

                  {/* Description */}
                  <div className="flex flex-col">
                    <label className="text-sm font-medium mb-1">
                      Description
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Enter car description..."
                      className="px-3 py-2 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                      value={editingCar.description}
                      onChange={(e) =>
                        setEditingCar({
                          ...editingCar,
                          description: e.target.value,
                        })
                      }
                    />
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-3 justify-end pt-4">
                    <button
                      type="button"
                      onClick={closeEditModal}
                      className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isUpdating}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isUpdating ? "Updating..." : "Update Car"}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageCars;
