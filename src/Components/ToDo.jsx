import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addTask, toggleComplete, deleteTask, fetchTasks } from "../Redux/TodoSlice";


const ToDo = () => {
  const [task, setTask] = useState("");
  const dispatch = useDispatch();
  const { tasks, isLoading, error } = useSelector((state) => state.todos);

  useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  const handleAddTask = () => {
    if (task.trim() !== "") {
      dispatch(addTask(task));
      setTask("");
    }
  };

  const handleToggle = (id, currentStatus) => {
    dispatch(toggleComplete({ id, currentStatus }));
  };

  const handleDelete = (id) => {
    dispatch(deleteTask(id));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-pink-50 p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="bg-pink-200 p-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-pink-800">To-Do List</h1>
          <button
            onClick={() => dispatch(fetchTasks())}
            className="text-pink-700 hover:text-pink-900 text-sm font-medium"
            disabled={isLoading}
          >
            {isLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="p-6">
          <div className="flex mb-6">
            <input
              type="text"
              placeholder="Enter task..."
              value={task}
              onChange={(e) => setTask(e.target.value)}
              className="border border-pink-300 p-3 flex-grow rounded-l-lg focus:outline-none focus:ring-2 focus:ring-pink-400"
              onKeyPress={(e) => e.key === "Enter" && handleAddTask()}
              disabled={isLoading}
            />
            <button
              onClick={handleAddTask}
              className="bg-pink-500 hover:bg-pink-600 text-white px-6 rounded-r-lg transition-colors duration-200 disabled:opacity-50"
              disabled={isLoading}
            >
              Add
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
              Error: {error}
            </div>
          )}

          {isLoading && tasks.length === 0 ? (
            <div className="text-center py-4 text-pink-600">
              Loading tasks...
            </div>
          ) : (
            <ul className="space-y-3">
              {tasks.map((t) => (
                <li
                  key={t.id}
                  className="flex justify-between items-center p-3 rounded-lg hover:bg-pink-50 transition-colors duration-150"
                >
                  <span
                    onClick={() => handleToggle(t.id, t.completed)}
                    className={`flex-grow cursor-pointer ${
                      t.completed
                        ? "line-through text-pink-400"
                        : "text-pink-700"
                    }`}
                  >
                    {t.text || t.title}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(t.id);
                    }}
                    className="text-pink-500 hover:text-pink-700 transition-colors duration-150"
                  >
                    ❌
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default ToDo;
