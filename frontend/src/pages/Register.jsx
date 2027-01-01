import { useState } from "react";
import { Link } from "react-router-dom";
import register from "../assets/register.webp";
import {registerUser} from "../redux/slices/authSlice";
import {mergeCart} from "../redux/slices/cartSlice";
import {useDispatch, useSelector} from "react-redux";
import {useNavigate} from "react-router-dom";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPawssword] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {loading, error, guestId} = useSelector((state) => state.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    let user;
    try {
      user = await dispatch(registerUser({ name, email, password })).unwrap();
    } catch (registerError) {
      console.error(registerError);
      return;
    }

    try {
      await dispatch(mergeCart({ guestId, user })).unwrap();
    } catch (registerError) {
      console.error(registerError);
    }
    navigate("/");
  };

  return (
    <div className="flex">
      <div className="w-full md:w-1/2 flex flex-col justify-center items-center p-8 md:p-12">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md bg-white p-8 rounded-lg border shadow-sm"
        >
          <div className="flex justify-center mb-6">
            <h2 className="text-xl font-medium">ZStore</h2>
          </div>
          <h2 className="text-xl font-bold text-center mb-6">Hey there!</h2>
          <p className="text-center mb-6">
            Enter your username and password to register
          </p>

          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full p-2 border rounded"
              placeholder="Enter your name"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full p-2 border rounded"
              placeholder="Enter your email address"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPawssword(e.target.value)}
              required
              className="w-full p-2 border rounded"
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-black text-white p-2 rounded-lg font-semibold hover:bg-gray-800 transition"
          >
            {loading ? "Signing up..." : "Sign Up"}
          </button>
          {error && <p className="text-red-600 mt-4">{error}</p>}

          <p className="mt-6 text-center text-sm">
            Already have an account? {}
            <Link to="/login" className="text-blue-500">
              Login
            </Link>
          </p>
        </form>
      </div>

      <div className="hidden md:block w-1/2 bg-gray-800">
        <div className="h-full flex flex-col justify-center items-">
          <img
            src={register}
            alt="Register to Account"
            className="h-187.5 w-full object-cover"
          />
        </div>
      </div>
    </div>
  );
};

export default Register;
