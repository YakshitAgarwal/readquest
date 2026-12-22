import axios from "axios";
import Shell from "../components/Shell";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CreateTaskButton from "../components/CreateTaskButton";

const CreateTask = ({ user, setUser }) => {
  const [taskData, setTaskData] = useState({
    title: "",
    description: "",
    formUrl: "",
    responseSheetId: "",
    amount: "",
  });

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setTaskData({ ...taskData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setLoading(true);

    try {
      const userInfo = JSON.parse(localStorage.getItem("userInfo"));
      const config = {
        headers: {
          "Content-type": "application/json",
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const payload = {
        ...taskData,
        amount: Number(taskData.amount),
      };

      const { data } = await axios.post("/api/tasks/create", payload, config);

      localStorage.setItem("taskInfo", JSON.stringify(data));

      alert("Task created successfully");
      navigate("/");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Shell user={user} setUser={setUser} narrow>
      <form className="flex flex-col gap-6">
        <h1 className="text-[clamp(36px,4.6vw,52px)] font-normal leading-[1.05] tracking-[-0.025em]">
          Sponsor a task
        </h1>

          <div className="flex flex-col gap-2">
            <label htmlFor="title" className="label">
              Title
            </label>

            <input
              id="title"
              name="title"
              type="text"
              placeholder="Enter the title for task"
              value={taskData.title}
              onChange={handleChange}
              required
              className="field"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="description" className="label">
              Description
            </label>

            <textarea
              id="description"
              name="description"
              placeholder="Enter the details for your task"
              value={taskData.description}
              onChange={handleChange}
              required
              rows={4}
              className="field resize-y"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="formUrl" className="label">
              Form URL
            </label>

            <input
              id="formUrl"
              name="formUrl"
              type="url"
              placeholder="Enter the relevant link for your task"
              value={taskData.formUrl}
              onChange={handleChange}
              required
              className="field"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="responseSheetId" className="label">
              Response Sheet ID
            </label>

            <input
              id="responseSheetId"
              name="responseSheetId"
              type="text"
              placeholder="Enter the relevant response sheet link for your task"
              value={taskData.responseSheetId}
              onChange={handleChange}
              required
              className="field"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="amount" className="label">
              Amount
            </label>

            <input
              id="amount"
              name="amount"
              type="number"
              placeholder="Enter the amount in dollars"
              value={taskData.amount}
              onChange={handleChange}
              required
              className="field"
            />
          </div>

        <CreateTaskButton loading={loading} onPaymentSuccess={handleSubmit} />
      </form>
    </Shell>
  );
};

export default CreateTask;
