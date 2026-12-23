import { useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Moon, Search, Sun, X } from "lucide-react";
import { useTheme } from "../theme";
import AuthModal from "./AuthModal";
import Modal from "./Modal";

const Navbar = ({ user, setUser }) => {
  const [showLogin, setShowLogin] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { theme, toggleTheme } = useTheme();
  const inputRef = useRef(null);

  const urlQuery = pathname === "/" ? params.get("q") || "" : "";
  const [typed, setTyped] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  // While typing we show what was typed; otherwise mirror the URL.
  const query = typed ?? urlQuery;
  const open = searchOpen || urlQuery !== "";

  const goSearch = (value, replace) => {
    const trimmed = value.trim();
    navigate(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : "/", { replace });
  };

  const openSearch = () => {
    setSearchOpen(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const closeSearch = () => {
    setTyped(null);
    setSearchOpen(false);
    if (urlQuery) navigate("/");
  };

  const tabs = [
    { name: user?.isCompany ? "Tasks" : "Articles", route: "/" },
    { name: "Sponsors", route: "/sponsors" },
    { name: "FAQ", route: "/faq" },
  ];

  const logout = () => {
    localStorage.removeItem("userInfo");
    setUser(null);
  };

  return (
    <>
      <header className="mx-auto flex w-full max-w-[1120px] flex-wrap items-center justify-between gap-x-8 gap-y-4 border-b border-rule px-6 pb-5 pt-8">
        <div className="flex flex-wrap items-baseline gap-x-10 gap-y-2">
          <Link
            to="/"
            className="text-[32px] font-semibold leading-none tracking-[-0.025em]"
          >
            ReadQuest
          </Link>
          <nav aria-label="Main" className="flex items-center gap-6">
            {tabs.map((tab) => {
              const active = pathname === tab.route;
              return (
                <Link
                  key={tab.name}
                  to={tab.route}
                  aria-current={active ? "page" : undefined}
                  className={`font-sans text-[15px] ${
                    active
                      ? "font-semibold text-ink underline decoration-brass decoration-2 underline-offset-[10px]"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {tab.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {open ? (
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                goSearch(query, false);
              }}
              className="relative"
            >
              <input
                ref={inputRef}
                type="search"
                aria-label="Search articles"
                placeholder="Search articles"
                value={query}
                onChange={(e) => {
                  setTyped(e.target.value);
                  // Filter live when already on the article list
                  if (pathname === "/") goSearch(e.target.value, true);
                }}
                onKeyDown={(e) => e.key === "Escape" && closeSearch()}
                className="field !w-[220px] !py-[8px] !pr-9 [&::-webkit-search-cancel-button]:hidden"
              />
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1.5 text-muted hover:text-ink"
              >
                <X size={16} />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search articles"
              className="cursor-pointer rounded-full p-2 text-muted hover:text-ink"
            >
              <Search size={20} />
            </button>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="cursor-pointer rounded-full p-2 text-muted hover:text-ink"
          >
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          {user && (
            <Link
              to="/profile"
              aria-label="Your profile"
              aria-current={pathname === "/profile" ? "page" : undefined}
              className={`mr-2 font-sans text-[14px] underline-offset-[6px] hover:text-ink hover:underline ${
                pathname === "/profile"
                  ? "font-semibold text-ink underline decoration-brass decoration-2"
                  : "text-muted"
              }`}
            >
              {user.name}
            </Link>
          )}
          {user?.isAdmin && (
            <Link to="/create-blog" className="btn-quiet">
              Create Blog
            </Link>
          )}
          {user?.isCompany && (
            <Link to="/create-task" className="btn-quiet">
              Create Task
            </Link>
          )}
          {user ? (
            <button onClick={logout} className="btn">
              Logout
            </button>
          ) : (
            <button onClick={() => setShowLogin(true)} className="btn">
              Login
            </button>
          )}
        </div>
      </header>

      {showLogin && (
        <Modal label="Log in or sign up" onClose={() => setShowLogin(false)}>
          <AuthModal closeModal={() => setShowLogin(false)} setUser={setUser} />
        </Modal>
      )}
    </>
  );
};

export default Navbar;
