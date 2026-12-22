import { useState } from "react";
import Shell from "../components/Shell";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const CreateBlog = ({ user, setUser }) => {
  const [blogData, setBlogData] = useState({
    title: "",
    body: "",
  });

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setBlogData({
      ...blogData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    console.log(blogData);
    try {
      const userInfo = JSON.parse(localStorage.getItem("userInfo"));
      const config = {
        headers: {
          "Content-type": "application/json",
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.post("/api/blogs/create", blogData, config);

      localStorage.setItem("blogInfo", JSON.stringify(data));

      alert("Blog created successfully");
      navigate("/");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Shell user={user} setUser={setUser} narrow>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <h1 className="text-[clamp(36px,4.6vw,52px)] font-normal leading-[1.05] tracking-[-0.025em]">
          Write a new article
        </h1>

          <div className="flex flex-col gap-2">
            <label htmlFor="title" className="label">
              Title
            </label>

            <input
              id="title"
              name="title"
              type="text"
              placeholder="Enter the title for your blog"
              value={blogData.title}
              onChange={handleChange}
              required
              className="field"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="body" className="label">
              Body
            </label>

            <textarea
              id="body"
              name="body"
              placeholder="Enter the contents for your blog"
              value={blogData.body}
              onChange={handleChange}
              required
              rows={10}
              className="field resize-y"
            />
          </div>

        <button
          type="submit"
          disabled={loading}
          className="btn self-start"
        >
          {loading ? "Creating…" : "Create Blog"}
        </button>
      </form>
    </Shell>
  );
};

export default CreateBlog;
