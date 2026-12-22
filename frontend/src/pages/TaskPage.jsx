import { useParams } from "react-router-dom";
import Shell from "../components/Shell";
import { useState, useEffect } from "react";
import axios from "axios";

const TaskPage = ({ user, setUser }) => {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [task, setTask] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const getTaskById = async () => {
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
        const { data } = await axios.get(`/api/tasks/${id}`, config);

        setTask(data);
      } catch (error) {
        console.log(error.response?.data);

        setError(error.response?.data?.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };
    getTaskById();
  }, [id]);

  const rows = task && [
    ["Status", task.isActive ? "Active" : "Completed"],
    ["Description", task.description],
    ["Budget", `$${task.amount}`],
    ["Unlocks available", task.unlocksAvailable],
    ["Unlocks used", task.unlocksUsed],
  ];

  let content;

  if (loading) {
    content = <p className="font-sans text-muted">Loading…</p>;
  } else if (error) {
    content = <p className="text-[24px]">{error}</p>;
  } else if (!task) {
    content = <p className="text-[24px]">We couldn't find that task.</p>;
  } else {
    content = (
      <article>
        <h1 className="text-[clamp(36px,5vw,60px)] font-normal leading-[1.05] tracking-[-0.025em]">
          {task.title}
        </h1>
        <p className="mt-5 font-sans text-[15px] text-muted">
          Created by {user.name}
          <span className="ml-4">
            {new Date(task.creationDate).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
        </p>
        <dl className="mt-10 divide-y divide-rule border-y border-rule">
          {rows.map(([term, value]) => (
            <div
              key={term}
              className="grid grid-cols-1 gap-1 py-5 sm:grid-cols-[200px_1fr] sm:gap-8"
            >
              <dt className="font-sans text-[15px] text-muted">{term}</dt>
              <dd className="text-[20px] leading-[1.5]">{value}</dd>
            </div>
          ))}
        </dl>
      </article>
    );
  }

  return (
    <Shell user={user} setUser={setUser} narrow>
      {content}
    </Shell>
  );
};

export default TaskPage;
