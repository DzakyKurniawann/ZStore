import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  createCheckout,
  finalizeCheckout,
  payCheckout,
} from "../../redux/slices/checkoutSlice";
import { clearCart } from "../../redux/slices/cartSlice";
import PayPalButton from "./PayPalButton";

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cart, loading: cartLoading, error: cartError } =
    useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const { loading, error } = useSelector((state) => state.checkout);
  const [checkoutId, setCheckoutId] = useState(null);
  const [shippingAddress, setShippingAddress] = useState({
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    postalCode: "",
    country: "",
    phone: "",
  });

  const handleCreateCheckout = async (event) => {
    event.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }

    const checkoutItems = cart.products.map((product) => ({
      productId: product.productId,
      name: product.name,
      image: product.image,
      price: Number(product.price),
      quantity: product.quantity,
      size: product.size,
      color: product.color,
    }));

    try {
      const result = await dispatch(
        createCheckout({
          checkoutItems,
          shippingAddress,
          paymentMethod: "PayPal",
          totalPrice: cart.totalPrice,
        }),
      ).unwrap();
      setCheckoutId(result._id);
    } catch (checkoutError) {
      console.error(checkoutError);
    }
  };

  const handlePaymentSuccess = async (details) => {
    try {
      await dispatch(
        payCheckout({
          id: checkoutId,
          paymentStatus: "paid",
          paymentDetails: details,
        }),
      ).unwrap();
      const order = await dispatch(finalizeCheckout(checkoutId)).unwrap();
      dispatch(clearCart());
      navigate("/order-confirmation", { state: { order } });
    } catch (paymentError) {
      console.error(paymentError);
    }
  };

  if (cartLoading) return <p className="p-6">Loading cart...</p>;
  if (cartError) return <p className="p-6 text-red-600">{cartError}</p>;
  if (!cart?.products?.length) {
    return <p className="p-6">Your cart is empty.</p>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto py-10 px-6">
      <div className="bg-white rounded-lg p-6">
        <h1 className="text-2xl uppercase mb-6">Checkout</h1>
        <form onSubmit={handleCreateCheckout}>
          <h2 className="text-lg mb-4">Contact Details</h2>
          <div className="mb-4">
            <label className="block text-gray-700">Email</label>
            <input
              type="email"
              value={user?.email || ""}
              className="w-full p-2 border rounded"
              disabled
            />
          </div>

          <h2 className="text-lg mb-4">Delivery</h2>
          {[
            ["firstName", "First Name"],
            ["lastName", "Last Name"],
            ["address", "Address"],
            ["city", "City"],
            ["postalCode", "Postal Code"],
            ["country", "Country"],
            ["phone", "Phone"],
          ].map(([name, label]) => (
            <div className="mb-4" key={name}>
              <label className="block text-gray-700">{label}</label>
              <input
                type="text"
                value={shippingAddress[name]}
                onChange={(event) =>
                  setShippingAddress({
                    ...shippingAddress,
                    [name]: event.target.value,
                  })
                }
                className="w-full p-2 border rounded"
                required
              />
            </div>
          ))}

          {error && <p className="text-red-600 mb-4">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-3 rounded disabled:opacity-50"
          >
            {loading ? "Preparing checkout..." : "Continue to Payment"}
          </button>

          {checkoutId && (
            <div className="mt-6">
              <h2 className="text-lg mb-4">Pay with PayPal</h2>
              <PayPalButton
                amount={cart.totalPrice}
                onSuccess={handlePaymentSuccess}
                onError={(paymentError) => console.error(paymentError)}
              />
            </div>
          )}
        </form>
      </div>

      <aside className="bg-gray-50 p-6 rounded-lg">
        <h2 className="text-lg mb-4">Order Summary</h2>
        {cart.products.map((product) => (
          <div
            key={`${product.productId}-${product.size}-${product.color}`}
            className="flex items-start justify-between py-2 border-b"
          >
            <div className="flex items-start">
              <img
                src={product.image}
                alt={product.name}
                className="w-20 h-24 object-cover mr-4"
              />
              <div>
                <h3>{product.name}</h3>
                <p className="text-gray-500">
                  Size: {product.size} | Color: {product.color}
                </p>
                <p className="text-gray-500">Qty: {product.quantity}</p>
              </div>
            </div>
            <p>${(Number(product.price) * product.quantity).toLocaleString()}</p>
          </div>
        ))}
        <div className="flex justify-between text-lg mt-4 border-t pt-4">
          <p>Total</p>
          <p>${Number(cart.totalPrice).toLocaleString()}</p>
        </div>
      </aside>
    </div>
  );
};

export default Checkout;
