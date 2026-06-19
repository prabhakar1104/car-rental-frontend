import React, { useEffect, useState } from "react";
import Title from "../../components/owner/Title";
import { useAppContext } from "../../context/AppContext";
import toast from "react-hot-toast";

const ManageBooking = () => {
  const { axios, formatCurrency, isSignedIn } = useAppContext();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fectchOwnerBookings = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/api/bookings/owner");
      data.success 
        ? setBookings(data.bookings) 
        : toast.error(data.message || "Failed to fetch bookings");
    } catch (error) {
      console.error("Bookings fetch error:", error);
      toast.error(error?.response?.data?.message || error.message || "Failed to fetch bookings");
    } finally {
      setLoading(false);
    }
  };

  const changeBookingStatus = async (bookingId, status) => {
    try {
      const { data } = await axios.post("/api/bookings/change-status", {
        bookingId,
        status,
      });
      
      if (data.success) {
        // ADDED FALLBACK: In case data.message is undefined
        toast.success(data.message || "Booking status updated successfully");
        
        if (status === "cancelled") {
          setBookings(bookings.filter((b) => b._id !== bookingId));
        } else {
          fectchOwnerBookings();
        }
      } else {
        toast.error(data.message || "Something went wrong on the server");
      }
    } catch (error) {
      console.error("Status change error:", error);
      // ADDED SAFETY: Checks if the error came from the backend response
      const errorMsg = error?.response?.data?.message || error.message || "Failed to update booking status";
      toast.error(errorMsg);
    }
  };

  useEffect(() => {
    if (isSignedIn) {
      fectchOwnerBookings();
    }
  }, [isSignedIn]);

  return (
    <div className="px-4 pt-10 md:px w-full">
      <Title
        title="Manage Booking"
        subTitle="Track all customer bookings, approve or cancle requests, and manage booking statuses."
      />

      <div className="max-w-3xl w-full rounded-md overflow-hidden border border-borderColor mt-6">
        <table className="w-full border-collapse text-left text-sm text-gray-600">
          <thead className="text-gray-500">
            <tr>
              <th className="p-3 font-medium">Car</th>
              <th className="p-3 font-medium max-md:hidden">Date Range</th>
              <th className="p-3 font-medium">Total</th>
              <th className="p-3 font-medium max-md:hidden">Payment</th>
              <th className="p-3 font-medium">Actions</th>
            </tr>
          </thead>

          <tbody>
            {bookings.map((booking, index) => {
              if (!booking?.car || !booking._id) {
                return null;
              }
              return (
                <tr
                  key={index}
                  className="border-t border-borderColor text-gray-500"
                >
                  <td className="p-3 flex item-center gap-3">
                    <img
                      src={booking.car.image}
                      alt=""
                      className="h-12 w-12 aspect-square rounded-md object-cover"
                    />
                    <p className="font-medium max-md:hidden">
                      {booking.car.brand} {booking.car.model}
                    </p>
                  </td>

                  <td className="p-3 max-md:hidden">
                    {booking.pickupDate && booking.returnDate
                      ? `${String(booking.pickupDate).split("T")[0]} to ${String(booking.returnDate).split("T")[0]}`
                      : "N/A"}
                  </td>

                  <td className="p-3">{formatCurrency(booking.price)}</td>

                  <td className="p-3 max-md:hidden">
                    <span className="bg-gray-100 px-3 py-1 rounded-full text-xs">
                      offline
                    </span>
                  </td>

                  <td className="p-3">
                    {booking.status === "pending" ? (
                      <select
                        onChange={(e) =>
                          changeBookingStatus(booking._id, e.target.value)
                        }
                        value={booking.status}
                        className="px-2 py-1.5 text-gray-500 border border-borderColor rounded-md outline-none"
                      >
                        <option value="pending">Pending</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="confirmed">Confirmed</option>
                      </select>
                    ) : (
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          booking.status === "confirmed"
                            ? "bg-green-100 text-green-500"
                            : "bg-red-100 text-red-500"
                        }`}
                      >
                        {booking.status}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageBooking;