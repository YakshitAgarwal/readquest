import axios from "axios";
import { useNavigate } from "react-router-dom";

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-[500px] rounded-2xl bg-white p-8 text-center">
        <h2 className="text-[30px] font-semibold">{task.title}</h2>

        <p className="mt-3 text-[18px] text-gray-600">
          Description: {task.description}
        </p>

        <h2 className="mt-3 text-[22px]">
          Verification code: {verificationCode}
        </h2>

        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            onClick={onClose}
            className="cursor-pointer rounded-xl border px-5 py-3"
          >
            Cancel
          </button>

          <a
            href={task.formUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-black px-5 py-3 text-white"
          >
            Complete Task
          </a>

          <button
            onClick={handleVerify}
            className="rounded-xl bg-gray-600 px-5 py-3 text-white cursor-pointer"
          >
            Verify Task
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;
