import { useState } from "react";
import Shell from "../components/Shell";
import { Link, useSearchParams } from "react-router-dom";
import { useEffect } from "react";
import axios from "axios";
import Task from "../components/Task";

const CompanyHome = ({ user, setUser }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [params] = useSearchParams();
  const query = (params.get("q") || "").trim().toLowerCase();

  const visibleTasks = query
    ? tasks.filter((task) =>
        [task.title, task.description].some((field) =>
          field?.toLowerCase().includes(query),
        ),
      )
    : tasks;

  useEffect(() => {
    const getTasks = async () => {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        };
        const { data } = await axios.get("/api/tasks", config);
        console.log(data);
        setTasks(data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    getTasks();
  }, [user]);

  return (
    <Shell user={user} setUser={setUser}>
      <h1 className="text-[clamp(36px,4.6vw,56px)] font-normal leading-[1.05] tracking-[-0.025em]">
        Your sponsored tasks
      </h1>
      {loading ? (
        <p className="mt-10 font-sans text-muted">Loading tasks…</p>
      ) : visibleTasks.length === 0 && query ? (
        <p className="mt-10 max-w-[30em] text-[22px] leading-[1.5] text-muted">
          No tasks match “{params.get("q")}”.
        </p>
      ) : tasks.length === 0 ? (
        <div className="mt-10 flex flex-col items-start gap-6">
          <p className="max-w-[30em] text-[22px] leading-[1.5] text-muted">
            You haven't created a task yet. Each task pays for readers to
            unlock articles in exchange for a response to your form.
          </p>
          <Link to="/create-task" className="btn">
            Create Task
          </Link>
        </div>
      ) : (
        <div className="mt-10 divide-y divide-rule border-y border-rule">
          {visibleTasks.map((task) => (
            <Task key={task._id} task={task} />
          ))}
        </div>
      )}
    </Shell>
  );
};

export default CompanyHome;
