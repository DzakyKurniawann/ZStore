import { useEffect } from "react";
import { RiDeleteBin3Line } from "react-icons/ri";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchCart,
  removeFromCart,
  updateCartItemQuantity,
} from "../../redux/slices/cartSlice";

const CartContents = () => {
  const dispatch = useDispatch();
  const { cart, loading, error } = useSelector((state) => state.cart);
  const { user, guestId } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchCart({ userId: user?._id, guestId }));
  }, [dispatch, guestId, user?._id]);

  const updateQuantity = (product, quantity) => {
    dispatch(
      updateCartItemQuantity({
        productId: product.productId,
        quantity,
        size: product.size,
        color: product.color,
        guestId,
        userId: user?._id,
      }),
    );
  };

  const removeProduct = (product) => {
    dispatch(
      removeFromCart({
        productId: product.productId,
        size: product.size,
        color: product.color,
        guestId,
        userId: user?._id,
      }),
    );
  };

  if (loading) return <p>Loading cart...</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!cart?.products?.length) return <p>Your cart is empty.</p>;

  return (
    <div>
      {cart.products.map((product) => (
        <div
          key={`${product.productId}-${product.size}-${product.color}`}
          className="flex items-start justify-between py-4 border-b"
        >
          <div className="flex items-start">
            <img
              src={product.image}
              alt={product.name}
              className="w-20 h-24 object-cover mr-4 rounded"
            />
            <div>
              <h3>{product.name}</h3>
              <p className="text-sm text-gray-500">
                size: {product.size} | color: {product.color}
              </p>
              <div className="flex items-center mt-2">
                <button
                  type="button"
                  onClick={() => updateQuantity(product, product.quantity - 1)}
                  className="border rounded px-2 py-1 text-xl font-medium"
                  aria-label={`Decrease ${product.name} quantity`}
                >
                  -
                </button>
                <span className="mx-4">{product.quantity}</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(product, product.quantity + 1)}
                  className="border rounded px-2 py-1 text-xl font-medium"
                  aria-label={`Increase ${product.name} quantity`}
                >
                  +
                </button>
              </div>
            </div>
          </div>
          <div>
            <p>$ {Number(product.price).toLocaleString()}</p>
            <button
              type="button"
              onClick={() => removeProduct(product)}
              aria-label={`Remove ${product.name}`}
            >
              <RiDeleteBin3Line className="h-6 w-6 mt-2 text-red-600" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CartContents;
