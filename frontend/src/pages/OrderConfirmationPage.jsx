import { Link, useLocation } from "react-router-dom";

const OrderConfirmationPage = () => {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center">
        <h1 className="text-3xl font-bold mb-4">Order not available</h1>
        <p className="mb-6">No completed order was found for this page.</p>
        <Link to="/" className="text-blue-500 hover:underline">
          Return to shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-4xl font-bold text-center text-emerald-700 mb-8">
        Thank You for Your Order!
      </h1>
      <div className="p-6 rounded-lg border">
        <h2 className="text-xl font-semibold mb-2">Order ID: {order._id}</h2>
        <p className="text-gray-500 mb-8">
          Order date: {new Date(order.createdAt).toLocaleString()}
        </p>
        {order.orderItems.map((item) => (
          <div key={item.productId} className="flex items-center mb-4">
            <img
              src={item.image}
              alt={item.name}
              className="w-16 h-16 object-cover rounded-md mr-4"
            />
            <div>
              <h3 className="font-semibold">{item.name}</h3>
              <p className="text-sm text-gray-500">
                {item.color} | {item.size}
              </p>
            </div>
            <div className="ml-auto text-right">
              <p>${item.price}</p>
              <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
            </div>
          </div>
        ))}
        <div className="border-t pt-4 mt-6 flex justify-between">
          <p>Total</p>
          <p>${order.totalPrice}</p>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
