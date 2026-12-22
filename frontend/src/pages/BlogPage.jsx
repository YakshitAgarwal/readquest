import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import Shell from "../components/Shell";

const BlogPage = ({ user, setUser }) => {
  const { id } = useParams();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getBlog = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        };
        const { data } = await axios.get(`/api/blogs/${id}`, config);

        setBlog(data);
      } catch (error) {
        console.log(error.response?.data);

        setError(error.response?.data?.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    getBlog();
  }, [id, user]);

  const notice = (text) => (
    <div className="flex flex-col items-start gap-6">
      <p className="text-[26px] leading-[1.35] tracking-[-0.01em]">{text}</p>
      <Link to="/" className="btn-quiet">
        Back to articles
      </Link>
    </div>
  );

  let content;

  if (loading) {
    content = <p className="font-sans text-muted">Loading…</p>;
  } else if (!user) {
    content = notice("Log in to read this article.");
  } else if (error) {
    content = notice(error);
  } else if (!blog) {
    content = notice("We couldn't find that article.");
  } else {
    content = (
      <article>
        <h1 className="text-[clamp(40px,6vw,64px)] font-normal leading-[1.04] tracking-[-0.025em]">
          {blog.title}
        </h1>
        <p className="mt-6 font-sans text-[15px] text-muted">
          By {blog.author}
          <span className="ml-4">
            {new Date(blog.publishDate).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
        </p>
        <div className="mt-12 max-w-[34em] whitespace-pre-wrap text-[21px] leading-[1.75]">
          {blog.body}
        </div>
      </article>
    );
  }

  return (
    <Shell user={user} setUser={setUser} narrow>
      {content}
    </Shell>
  );
};

export default BlogPage;
