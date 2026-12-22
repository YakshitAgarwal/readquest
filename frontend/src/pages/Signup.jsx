import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

const Signup = ({ closeModal, setUser }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    isCompany: false,
  });

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleIdentityChange = (isCompany) => {
    setFormData({
      ...formData,
      isCompany,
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

      const { data } = await axios.post("/api/users/signup", formData, config);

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
    <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="name" className="label">
            Name
          </label>

          <input
            id="name"
            name="name"
            type="text"
            placeholder="Enter your name"
            value={formData.name}
            onChange={handleChange}
            required
            className="field"
          />
        </div>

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

        <div className="flex flex-col gap-2">
          <span className="label">Account type</span>

          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={!formData.isCompany}
                onChange={() => handleIdentityChange(false)}
                className="h-5 w-5 cursor-pointer accent-pine"
              />

              <span className="font-sans text-[15px]">Reader</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isCompany}
                onChange={() => handleIdentityChange(true)}
                className="h-5 w-5 cursor-pointer accent-pine"
              />

              <span className="font-sans text-[15px]">Company</span>
            </label>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn w-full"
      >
        {loading ? (
          <>
            <LoaderCircle size={20} className="animate-spin" />
            Signing up...
          </>
        ) : (
          "Sign up"
        )}
      </button>
    </form>
  );
};

export default Signup;
