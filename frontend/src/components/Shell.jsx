import Navbar from "./Navbar";

const Shell = ({ user, setUser, children, narrow = false }) => {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} setUser={setUser} />
      <main
        className={`mx-auto w-full flex-1 px-6 pb-24 pt-12 ${
          narrow ? "max-w-[720px]" : "max-w-[1120px]"
        }`}
      >
        {children}
      </main>
      <footer className="mx-auto w-full max-w-[1120px] border-t border-rule px-6 py-8 font-sans text-[14px] text-muted">
        ReadQuest charges by the article, never by the month.
      </footer>
    </div>
  );
};

export default Shell;
