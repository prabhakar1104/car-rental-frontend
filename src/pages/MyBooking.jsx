import React, { useEffect, useState } from "react";
import { assets } from "../assets/assets";
import Title from "../components/Title";
import { useAppContext } from "../context/AppContext";
import toast from "react-hot-toast";
import { motion } from "motion/react";

const MyBooking = () => {
  const { axios, user, currency, formatCurrency } = useAppContext();

  const [bookings, setBookings] = useState([]);

  const fetchMybooking = async () => {
    try {
      const { data } = await axios.get("/api/bookings/user");
      console.log("✅ Bookings fetched:", data);
      if (data.success) {
        setBookings(data.bookings);
      } else {
        console.error("❌ Error fetching bookings:", data.message);
        toast.error(data.message);
      }
    } catch (error) {
      console.error("❌ Booking fetch error:", error);
      toast.error(error.message);
    }
  };

  const cancelBooking = async (bookingId) => {
    // Confirmation dialog
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    try {
      const { data } = await axios.post("/api/bookings/change-status", {
        bookingId,
        status: "cancelled",
      });

      if (data?.success) {
        toast.success("Booking cancelled successfully!");
        // Remove cancelled booking from list
        setBookings((prevBookings) =>
          prevBookings.filter((b) => b._id !== bookingId),
        );
      } else {
        toast.error(data?.message || "Failed to cancel booking");
      }
    } catch (error) {
      console.error("Cancel booking error:", error);
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to cancel booking",
      );
    }
  };

  useEffect(() => {
    user && fetchMybooking();
  }, [user]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="px-6 md:px-16 lg:px-24 xl:px-32 2xl:px-48 mt-16 text-sm  max-w-7xl"
    >
      <Title
        title="MyBookings"
        subTitle="View and manager your all car bookings "
        align="left"
      />

      <div>
        {bookings.length === 0 ? (
          <div className="mt-12 text-center py-8 border border-borderColor rounded-lg">
            <p className="text-gray-500">No bookings found</p>
          </div>
        ) : (
          bookings.map((booking, index) => {
            // Safety check for required data
            if (!booking || !booking._id || !booking?.car) {
              console.warn("Booking missing required data:", booking);
              return null;
            }

            // Ensure all date fields are strings
            const pickupDate = booking.pickupDate
              ? String(booking.pickupDate).split("T")[0]
              : "N/A";
            const returnDate = booking.returnDate
              ? String(booking.returnDate).split("T")[0]
              : "N/A";
            const createdDate = booking.createdAt
              ? String(booking.createdAt).split("T")[0]
              : "N/A";

            return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.4 }}
                key={booking._id}
                className="grid grid-cols-1 md:grid-cols-4 gap-6 p-6 
              border border-borderColor rounded-lg mt-5 first:mt-12"
              >
                {/* Car Image + Info */}
                <div className="md:col-span-1">
                  <div className="rounded-md overflow-hidden mb-3">
                    <img
                      src={booking.car.image}
                      alt=""
                      className="w-full h-auto aspect-video object-cover"
                    />
                  </div>
                  <p className="text-lg font-medium mt-2">
                    {booking.car.brand || "Unknown"}{" "}
                    {booking.car.model || "Unknown"}
                  </p>

                  <p className="text-gray-500">
                    {booking.car.year || "N/A"} {booking.car.category || "N/A"}{" "}
                    {booking.car.location || "N/A"}
                  </p>
                </div>

                {/* Booking Info */}
                <div className="md:col-span-2">
                  <div className="flex items-center gap-2">
                    <p className="px-3 py-1.5 bg-light rounded">{`Booking # ${index + 1}`}</p>
                    <p
                      className={`px-3 py-1 text-xs rounded-full ${
                        booking.status === "confirmed"
                          ? "bg-green-400/15 text-green-600"
                          : "bg-red-400/15 text-red-600"
                      }`}
                    >
                      {booking.status}
                    </p>
                  </div>

                  <div className="flex items-start gap-2 mt-3">
                    <img
                      src={assets.location_icon_colored}
                      alt=""
                      className="w-4 h-4 mt-1"
                    />
                    <div>
                      <p className="text-gray-500">Rental Period</p>
                      <p>
                        {pickupDate} To {returnDate}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 mt-3">
                    <img
                      src={assets.calendar_icon_colored}
                      alt=""
                      className="w-4 h-4 mt-1"
                    />
                    <div>
                      <p className="text-gray-500">Pick-up Location</p>
                      <p>{booking.car?.location || "N/A"}</p>
                    </div>
                  </div>
                </div>

                {/* Pricr */}

                <div className="md:col-span-1 flex flex-col justify-between gap-6">
                  <div className="text-sm text-gray-500 text-right">
                    <p>Total Price</p>
                    <h1 className="text-2xl font-semibold text-primary">
                      {formatCurrency(booking.price || 0)}
                    </h1>
                    <p>Booked on {createdDate}</p>
                  </div>

                  {/* Cancel Button */}
                  {booking.status === "pending" && (
                    <motion.button
                      onClick={() => cancelBooking(booking._id)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-4 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-all"
                    >
                       Cancel Booking
                    </motion.button>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </motion.div>
  );
};

export default MyBooking;
