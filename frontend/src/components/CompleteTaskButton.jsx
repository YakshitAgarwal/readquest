import { useState } from "react";
import axios from "axios";
import TaskModal from "./TaskModal";

const CompleteTaskButton = ({ blogId }) => {
  const [showModal, setShowModal] = useState(false);
  const [task, setTask] = useState(null);
  const [assignmentId, setAssignmentId] = useState(null);
  const [verificationCode, setVerificationCode] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCompleteTask = async () => {
    try {
      setLoading(true);

      const userInfo = JSON.parse(localStorage.getItem("userInfo"));

      const { data } = await axios.get(`/api/tasks/random?blogId=${blogId}`, {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      });

      setTask(data.task);
      setAssignmentId(data.assignmentId);
      setVerificationCode(data.verificationCode);
      setShowModal(true);
    } catch (error) {
      console.log(error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={handleCompleteTask}
        disabled={loading}
        className="flex w-full cursor-pointer items-center justify-between gap-6 rounded-lg border border-rule-strong bg-transparent px-5 py-4 text-left hover:border-ink hover:bg-paper disabled:cursor-wait disabled:opacity-60"
      >
        <span>
          <span className="block text-[21px] font-medium leading-tight">
            {loading ? "Finding a sponsor…" : "Complete a sponsor's task"}
          </span>
          <span className="mt-1 block font-sans text-[14px] text-muted">
            Answer a short form. The sponsor covers the cost.
          </span>
        </span>
        <span className="text-[26px] font-medium text-brass">Free</span>
      </button>

      {showModal && (
        <TaskModal
          task={task}
          assignmentId={assignmentId}
          verificationCode={verificationCode}
          onClose={() => setShowModal(false)}
          blogId={blogId}
        />
      )}
    </>
  );
};

export default CompleteTaskButton;
