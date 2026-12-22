import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="mx-auto flex min-h-screen max-w-[720px] flex-col items-start justify-center gap-6 px-6">
      <h1 className="text-[clamp(40px,6vw,72px)] font-normal leading-[1.05] tracking-[-0.025em]">
        This page isn't here.
      </h1>
      <p className="text-[20px] leading-[1.6] text-muted">
        The link may be old, or the article may have moved.
      </p>
      <Link to="/" className="btn">
        Back to articles
      </Link>
    </div>
  );
};

export default NotFound;
