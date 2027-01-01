import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { fetchOrderDetails } from "../redux/slices/orderSlice";

const OrderDetailsPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { orderDetails, loading, error } = useSelector(
    (state) => state.orders,
  );

  useEffect(() => {
    dispatch(fetchOrderDetails(id));
  }, [dispatch, id]);

  if (loading) return <p className="p-6">Loading order...</p>;
  if (error) return <p className="p-6 text-red-600">{error}</p>;
  if (!orderDetails) return <p className="p-6">Order not found.</p>;

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">Order Details</h1>
      <div className="p-4 sm:p-6 rounded-lg border">
        <div className="flex flex-col sm:flex-row justify-between mb-8">
          <div>
            <h2 className="text-lg md:text-xl font-semibold">
              Order ID: #{orderDetails._id}
            </h2>
            <p className="text-gray-600">
              {new Date(orderDetails.createdAt).toLocaleString()}
            </p>
          </div>
          <div className="flex flex-col items-start sm:items-end mt-4 sm:mt-0">
            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm mb-2">
              {orderDetails.isPaid ? "Paid" : "Pending"}
            </span>
            <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm">
              {orderDetails.isDelivered ? "Delivered" : "Processing"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="text-lg font-semibold mb-2">Payment</h3>
            <p>{orderDetails.paymentMethod}</p>
            <p>{orderDetails.paymentStatus}</p>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2">Shipping</h3>
            <p>
              {orderDetails.shippingAddress.address},{" "}
              {orderDetails.shippingAddress.city},{" "}
              {orderDetails.shippingAddress.country}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-gray-600 mb-4">
            <thead className="bg-gray-100">
              <tr>
                <th className="py-2 px-4">Product</th>
                <th className="py-2 px-4">Quantity</th>
                <th className="py-2 px-4">Unit Price</th>
                <th className="py-2 px-4">Total</th>
              </tr>
            </thead>
            <tbody>
              {orderDetails.orderItems.map((item) => (
                <tr key={item.productId} className="border-b">
                  <td className="py-2 px-4">
                    <Link
                      to={`/product/${item.productId}`}
                      className="text-blue-500 hover:underline"
                    >
                      {item.name}
                    </Link>
                  </td>
                  <td className="py-2 px-4">{item.quantity}</td>
                  <td className="py-2 px-4">${item.price}</td>
                  <td className="py-2 px-4">
                    ${item.price * item.quantity}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Link to="/my-orders" className="text-blue-500 hover:underline">
          Back to my orders
        </Link>
      </div>
    </div>
  );
};

export default OrderDetailsPage;
