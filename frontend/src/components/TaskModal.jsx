import axios from "axios";
import { useNavigate } from "react-router-dom";
import Modal from "./Modal";

const TaskModal = ({
  task,
  onClose,
  assignmentId,
  verificationCode,
  blogId,
}) => {
  const navigate = useNavigate();
  const handleVerify = async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem("userInfo"));

      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.post(
        "/api/tasks/verify",
        {
          assignmentId,
        },
        config,
      );

      console.log(data);

      alert("Task completed successfully!");
      onClose();

      navigate(`/blogs/${blogId}`);
    } catch (error) {
      console.log(error.response?.data || error);
      alert(error.response?.data?.message || "Task verification failed");
    }
  };

  return (
    <Modal label="Sponsor task" onClose={onClose} width="max-w-[520px]">
      <h2 className="pr-8 text-[30px] font-medium leading-[1.1] tracking-[-0.02em]">
        {task.title}
      </h2>
      <p className="mt-3 text-[17px] leading-[1.55] text-muted">
        {task.description}
      </p>

      <ol className="mt-7 flex list-decimal flex-col gap-2 pl-5 text-[17px] leading-[1.5]">
        <li>Open the form and paste your code into the “ReadQuest code” field.</li>
        <li>Submit the form.</li>
        <li>Come back here and verify your submission.</li>
      </ol>

      <div className="mt-6 rounded-md border border-rule-strong bg-paper px-5 py-4">
        <p className="font-sans text-[13px] text-muted">Your code</p>
        <p className="mt-1 select-all text-[28px] font-medium tracking-[0.06em] tabular-nums">
          {verificationCode}
        </p>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <a
          href={task.formUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn"
        >
          Open form
        </a>
        <button type="button" onClick={handleVerify} className="btn-quiet">
          Verify submission
        </button>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto cursor-pointer font-sans text-[14px] text-muted hover:text-ink"
        >
          Cancel
        </button>
      </div>
    </Modal>
  );
};

export default TaskModal;
