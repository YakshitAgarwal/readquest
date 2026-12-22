import { Link } from "react-router-dom";

const Task = ({ task }) => {
  return (
    <article className="grid grid-cols-1 items-center gap-x-10 gap-y-4 py-8 sm:grid-cols-[1fr_auto]">
      <div className="flex max-w-[640px] flex-col gap-3">
        <h3 className="text-[28px] font-medium leading-[1.15] tracking-[-0.015em]">
          <Link to={`/tasks/${task._id}`} className="hover:underline">
            {task.title}
          </Link>
        </h3>
        <p className="text-[18px] leading-[1.6] text-muted">
          {task.description.slice(0, 140)}
          {task.description.length > 140 && "…"}
        </p>
        <p className="font-sans text-[14px] text-muted">
          {task.isActive ? "Active" : "Completed"}
          <span className="ml-4">
            {task.unlocksUsed} of {task.unlocksAvailable} unlocks used
          </span>
          <span className="ml-4">
            {new Date(task.creationDate).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        </p>
      </div>
      <Link
        to={`/tasks/${task._id}`}
        className="font-sans text-[16px] font-semibold text-pine underline decoration-brass decoration-2 underline-offset-[6px] sm:justify-self-end"
      >
        View details
      </Link>
    </article>
  );
};

export default Task;
