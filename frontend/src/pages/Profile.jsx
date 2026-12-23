import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";
import Shell from "../components/Shell";

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const money = (n) => `$${Number(n).toFixed(3)}`;

const Message = ({ message }) =>
  message ? (
    <p
      role={message.type === "error" ? "alert" : "status"}
      className={`font-sans text-[14px] ${
        message.type === "error" ? "text-danger" : "text-ink"
      }`}
    >
      {message.text}
    </p>
  ) : null;

const Section = ({ title, children }) => (
  <section className="mt-14">
    <h2 className="border-b border-rule pb-4 text-[26px] font-medium tracking-[-0.015em]">
      {title}
    </h2>
    <div className="mt-7">{children}</div>
  </section>
);

const Field = ({ id, label, hint, ...props }) => (
  <div className="flex flex-col gap-2">
    <label htmlFor={id} className="label">
      {label}
    </label>
    <input id={id} name={id} className="field" {...props} />
    {hint && <p className="font-sans text-[13px] text-muted">{hint}</p>}
  </div>
);

const Profile = ({ user, setUser }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [details, setDetails] = useState({
    name: "",
    email: "",
    currentPassword: "",
  });
  const [detailsMessage, setDetailsMessage] = useState(null);
  const [savingDetails, setSavingDetails] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirm: "",
  });
  const [passwordMessage, setPasswordMessage] = useState(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const token = user?.token;

  useEffect(() => {
    if (!token) return;

    const load = async () => {
      try {
        const { data } = await axios.get("/api/users/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProfile(data);
        setDetails({ name: data.name, email: data.email, currentPassword: "" });
      } catch (error) {
        setLoadError(
          error.response?.data?.message || "We couldn't load your profile.",
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [token]);

  if (!user) {
    return <Navigate to="/" replace />;
  }

  const authConfig = { headers: { Authorization: `Bearer ${token}` } };

  // Keep the stored session in step with what the server now has
  const syncUser = (saved) => {
    const next = { ...user, ...saved };
    localStorage.setItem("userInfo", JSON.stringify(next));
    setUser(next);
    setProfile((current) => ({ ...current, ...saved }));
  };

  const emailChanged = profile && details.email.trim() !== profile.email;
  const detailsChanged =
    profile && (details.name.trim() !== profile.name || emailChanged);

  const saveDetails = async (e) => {
    e.preventDefault();
    setSavingDetails(true);
    setDetailsMessage(null);

    try {
      const body = { name: details.name, email: details.email };
      if (emailChanged) body.currentPassword = details.currentPassword;

      const { data } = await axios.put("/api/users/profile", body, authConfig);

      syncUser(data);
      setDetails({ name: data.name, email: data.email, currentPassword: "" });
      setDetailsMessage({ type: "success", text: "Your details are saved." });
    } catch (error) {
      setDetailsMessage({
        type: "error",
        text: error.response?.data?.message || "We couldn't save your details.",
      });
    } finally {
      setSavingDetails(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (passwords.newPassword !== passwords.confirm) {
      setPasswordMessage({
        type: "error",
        text: "The new passwords don't match.",
      });
      return;
    }

    setSavingPassword(true);

    try {
      await axios.put(
        "/api/users/profile",
        {
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        },
        authConfig,
      );

      setPasswords({ currentPassword: "", newPassword: "", confirm: "" });
      setPasswordMessage({ type: "success", text: "Your password is updated." });
    } catch (error) {
      setPasswordMessage({
        type: "error",
        text:
          error.response?.data?.message || "We couldn't update your password.",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const stats = profile?.stats;

  let summary = "";
  let rows = [];

  if (stats && profile.isCompany) {
    summary =
      stats.tasksCreated === 0
        ? "You haven't created a task yet."
        : `You've created ${plural(stats.tasksCreated, "task", "tasks")} and covered ${plural(stats.unlocksDelivered, "unlock", "unlocks")} for readers.`;
    rows = [
      ["Tasks created", stats.tasksCreated],
      ["Unlocks you've covered", stats.unlocksDelivered],
      ["Budget funded", money(stats.budgetFunded)],
    ];
  } else if (stats) {
    summary =
      stats.articlesUnlocked === 0
        ? "You haven't unlocked an article yet."
        : `You've unlocked ${plural(stats.articlesUnlocked, "article", "articles")} and paid ${money(stats.totalPaid)} in total.`;
    rows = [
      ["Articles unlocked", stats.articlesUnlocked],
      ["Unlocked by paying", stats.articlesPaid],
      ["Unlocked with sponsor tasks", stats.articlesViaTasks],
      ["Total paid", money(stats.totalPaid)],
      ["Tasks completed", stats.tasksCompleted],
    ];
  }

  return (
    <Shell user={user} setUser={setUser} narrow>
      <h1 className="text-[clamp(36px,5vw,60px)] font-normal leading-[1.05] tracking-[-0.025em]">
        Your profile
      </h1>

      {loading ? (
        <p className="mt-10 font-sans text-muted">Loading…</p>
      ) : loadError ? (
        <p role="alert" className="mt-10 text-[22px] leading-[1.5]">
          {loadError}
        </p>
      ) : (
        <>
          <p className="mt-5 max-w-[30em] text-[22px] leading-[1.5] text-muted">
            {summary}
          </p>

          <dl className="mt-10 divide-y divide-rule border-y border-rule">
            {rows.map(([term, value]) => (
              <div
                key={term}
                className="grid grid-cols-[1fr_auto] items-baseline gap-8 py-5"
              >
                <dt className="font-sans text-[15px] text-muted">{term}</dt>
                <dd className="text-[24px] font-medium tabular-nums">
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <Section title="Your details">
            <form onSubmit={saveDetails} className="flex flex-col gap-5">
              <Field
                id="name"
                label="Name"
                type="text"
                autoComplete="name"
                value={details.name}
                onChange={(e) =>
                  setDetails({ ...details, name: e.target.value })
                }
                required
              />
              <Field
                id="email"
                label="Email"
                type="email"
                autoComplete="email"
                value={details.email}
                onChange={(e) =>
                  setDetails({ ...details, email: e.target.value })
                }
                required
              />
              {emailChanged && (
                <Field
                  id="detailsPassword"
                  label="Current password"
                  type="password"
                  autoComplete="current-password"
                  hint="Enter your password to confirm the new email."
                  value={details.currentPassword}
                  onChange={(e) =>
                    setDetails({ ...details, currentPassword: e.target.value })
                  }
                  required
                />
              )}
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  className="btn"
                  disabled={!detailsChanged || savingDetails}
                >
                  {savingDetails ? "Saving…" : "Save details"}
                </button>
                <Message message={detailsMessage} />
              </div>
            </form>
          </Section>

          <Section title="Password">
            <form onSubmit={savePassword} className="flex flex-col gap-5">
              <Field
                id="currentPassword"
                label="Current password"
                type="password"
                autoComplete="current-password"
                value={passwords.currentPassword}
                onChange={(e) =>
                  setPasswords({
                    ...passwords,
                    currentPassword: e.target.value,
                  })
                }
                required
              />
              <Field
                id="newPassword"
                label="New password"
                type="password"
                autoComplete="new-password"
                hint="At least 8 characters."
                minLength={8}
                value={passwords.newPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, newPassword: e.target.value })
                }
                required
              />
              <Field
                id="confirm"
                label="Confirm new password"
                type="password"
                autoComplete="new-password"
                value={passwords.confirm}
                onChange={(e) =>
                  setPasswords({ ...passwords, confirm: e.target.value })
                }
                required
              />
              <div className="flex flex-wrap items-center gap-4">
                <button type="submit" className="btn" disabled={savingPassword}>
                  {savingPassword ? "Updating…" : "Update password"}
                </button>
                <Message message={passwordMessage} />
              </div>
            </form>
          </Section>
        </>
      )}
    </Shell>
  );
};

export default Profile;
