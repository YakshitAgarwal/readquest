import { Link } from "react-router-dom";
import { useState } from "react";
import AuthModal from "./AuthModal";
import Modal from "./Modal";
import PayModal from "./PayModal";

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const Blog = ({
  blog,
  user,
  unlockedBlogs,
  setUnlockedBlogs,
  setUser,
  lead = false,
}) => {
  const [showLogin, setShowLogin] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);

  const isUnlocked = unlockedBlogs.some(
    (id) => String(id) === String(blog._id),
  );

  const canAccess = user?.isAdmin || isUnlocked;

  const action = canAccess ? (
    <Link
      to={`/blogs/${blog._id}`}
      className="font-sans text-[16px] font-semibold text-pine underline decoration-brass decoration-2 underline-offset-[6px]"
    >
      Read article
    </Link>
  ) : (
    <button
      type="button"
      onClick={() => (user ? setShowPayModal(true) : setShowLogin(true))}
      className={`stub ${lead ? "stub-lg" : ""}`}
      aria-label={
        user
          ? `Unlock ${blog.title} for $0.005`
          : `Log in to unlock ${blog.title}`
      }
    >
      <span className="stub-price">$0.005</span>
      <span className="stub-note">{user ? "Unlock" : "Log in to unlock"}</span>
    </button>
  );

  const byline = (
    <p className="font-sans text-[14px] text-muted">
      By {blog.author}
      <span className="ml-4">{formatDate(blog.publishDate)}</span>
    </p>
  );

  const excerpt = (
    <p
      className={`${canAccess ? "" : "fade-bottom"} text-muted ${
        lead ? "max-w-[34em] text-[21px] leading-[1.55]" : "text-[18px] leading-[1.6]"
      }`}
    >
      {blog.excerpt}
      {blog.hasMore && "…"}
    </p>
  );

  return (
    <>
      {lead ? (
        <article className="flex flex-col gap-7">
          <h2 className="text-[clamp(40px,5.4vw,66px)] font-normal leading-[1.04] tracking-[-0.025em]">
            {canAccess ? (
              <Link to={`/blogs/${blog._id}`}>{blog.title}</Link>
            ) : (
              blog.title
            )}
          </h2>
          {excerpt}
          {byline}
          <div className="mt-1">{action}</div>
        </article>
      ) : (
        <article className="grid grid-cols-1 items-center gap-x-10 gap-y-5 py-8 sm:grid-cols-[1fr_auto]">
          <div className="flex max-w-[640px] flex-col gap-3">
            <h3 className="text-[28px] font-medium leading-[1.15] tracking-[-0.015em]">
              {canAccess ? (
                <Link to={`/blogs/${blog._id}`} className="hover:underline">
                  {blog.title}
                </Link>
              ) : (
                blog.title
              )}
            </h3>
            {excerpt}
            {byline}
          </div>
          <div className="sm:justify-self-end">{action}</div>
        </article>
      )}

      {showLogin && (
        <Modal label="Log in or sign up" onClose={() => setShowLogin(false)}>
          <AuthModal closeModal={() => setShowLogin(false)} setUser={setUser} />
        </Modal>
      )}
      {showPayModal && (
        <Modal label="Unlock this article" onClose={() => setShowPayModal(false)}>
          <PayModal
            blogId={blog._id}
            user={user}
            onUnlock={() => {
              setUnlockedBlogs((previous) => [...previous, blog._id]);
              setShowPayModal(false);
            }}
          />
        </Modal>
      )}
    </>
  );
};

export default Blog;
