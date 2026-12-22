import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

const Login = ({ closeModal, setUser }) => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const config = {
        headers: {
          "Content-type": "application/json",
        },
      };

      const { data } = await axios.post("/api/users/login", formData, config);

      localStorage.setItem("userInfo", JSON.stringify(data));

      setUser(data);

      closeModal();
      navigate("/");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-7 flex flex-col"
    >
      <div className="flex flex-col justify-center gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="label">
            Email
          </label>

          <input
            id="email"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
            className="field"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="label">
            Password
          </label>

          <input
            id="password"
            name="password"
            type="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            required
            className="field"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn mt-8 w-full"
      >
        {loading ? (
          <>
            <LoaderCircle size={20} className="animate-spin" />
            Logging in...
          </>
        ) : (
          "Log in"
        )}
      </button>
    </form>
  );
};

export default Login;
