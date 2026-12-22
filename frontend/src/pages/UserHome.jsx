import Shell from "../components/Shell";
import Blog from "../components/Blog";
import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

const UserHome = ({ user, setUser }) => {
  const [blogs, setBlogs] = useState([]);
  const [unlockedBlogs, setUnlockedBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUnlockedBlogs = async () => {
      if (!user) {
        setUnlockedBlogs([]);
        return;
      }
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        };
        const { data } = await axios.get("/api/blogs/unlocked", config);
        console.log(data);
        setUnlockedBlogs(data);
      } catch (error) {
        console.log(error);
      }
    };
    getUnlockedBlogs();
  }, [user]);

  useEffect(() => {
    const getAllBlogs = async () => {
      try {
        const { data } = await axios.get("/api/blogs");
        setBlogs(data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    getAllBlogs();
  }, []);

  const [params] = useSearchParams();
  const query = (params.get("q") || "").trim();

  // Newest first, so the lead story is always the latest article
  const newestFirst = useMemo(
    () =>
      [...blogs].sort(
        (a, b) => new Date(b.publishDate) - new Date(a.publishDate),
      ),
    [blogs],
  );

  const results = useMemo(() => {
    if (!query) return newestFirst;
    const needle = query.toLowerCase();
    return newestFirst.filter((blog) =>
      [blog.title, blog.author, blog.excerpt].some((field) =>
        field?.toLowerCase().includes(needle),
      ),
    );
  }, [newestFirst, query]);

  const [lead, ...rest] = results;

  const item = (blog, isLead = false) => (
    <Blog
      key={blog._id}
      blog={blog}
      user={user}
      unlockedBlogs={unlockedBlogs}
      setUnlockedBlogs={setUnlockedBlogs}
      setUser={setUser}
      lead={isLead}
    />
  );

  return (
    <Shell user={user} setUser={setUser}>
      {loading ? (
        <p className="font-sans text-muted">Loading articles…</p>
      ) : query ? (
        <section aria-label="Search results">
          <h1 className="border-b border-rule pb-4 text-[26px] font-medium tracking-[-0.015em]">
            {results.length === 0
              ? `No articles match “${query}”`
              : `${results.length} ${
                  results.length === 1 ? "article matches" : "articles match"
                } “${query}”`}
          </h1>
          {results.length === 0 ? (
            <p className="mt-8 max-w-[30em] text-[20px] leading-[1.6] text-muted">
              Try a different word, or search by an author's name.
            </p>
          ) : (
            <div className="divide-y divide-rule">
              {results.map((blog) => item(blog))}
            </div>
          )}
        </section>
      ) : blogs.length === 0 ? (
        <p className="max-w-[30em] text-[22px] leading-[1.5] text-muted">
          No articles have been published yet. Check back soon.
        </p>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-20">
            {item(lead, true)}

            <aside className="self-start rounded-[10px] bg-pine p-8 text-on-pine">
              <h2 className="text-[30px] font-normal leading-[1.1] tracking-[-0.02em]">
                Read by the article, not the month.
              </h2>
              <p className="mt-4 text-[18px] leading-[1.55] text-on-pine/80">
                Every piece costs half a cent. Prefer not to pay? Finish a short
                task for a sponsor and they cover it.
              </p>
              <p className="mt-6 font-sans text-[14px] leading-[1.5] text-on-pine/70">
                No subscription, no card on file. What you unlock is yours to
                reread.
              </p>
            </aside>
          </section>

          {rest.length > 0 && (
            <section className="mt-20" aria-label="More articles">
              <h2 className="border-b border-rule pb-4 text-[26px] font-medium tracking-[-0.015em]">
                More to read
              </h2>
              <div className="divide-y divide-rule">
                {rest.map((blog) => item(blog))}
              </div>
            </section>
          )}
        </>
      )}
    </Shell>
  );
};

export default UserHome;
