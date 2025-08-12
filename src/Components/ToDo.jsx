import React, { useState, useEffect } from 'react';

const ToDo = () => {
  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const API_BASE = "https://689b4538e727e9657f646d36.mockapi.io/fetch";

  const fetchData = async (url, options = {}) => {
    try {
      const response = await fetch(url, options);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (err) {
      throw err;
    }
  };

  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchData(API_BASE);
      setTasks(data);
      localStorage.setItem('todo-tasks', JSON.stringify(data));
    } catch (err) {
      setError(err.message);
      const savedTasks = localStorage.getItem('todo-tasks');
      if (savedTasks) setTasks(JSON.parse(savedTasks));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const savedTasks = localStorage.getItem('todo-tasks');
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    fetchTasks();
  }, []);

  useEffect(() => {
    if (!isLoading) localStorage.setItem('todo-tasks', JSON.stringify(tasks));
  }, [tasks, isLoading]);

  const handleTaskAction = async (action, id, data = {}) => {
    try {
      setIsLoading(true);
      let updatedTasks = [...tasks];
      
      if (action === 'add') {
        const newTask = await fetchData(API_BASE, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: task, completed: false })
        });
        updatedTasks = [newTask, ...tasks];
        setTask('');
      } 
      else if (action === 'toggle') {
        const updatedTask = await fetchData(`${API_BASE}/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ completed: !data.currentStatus })
        });
        updatedTasks = tasks.map(t => t.id === id ? updatedTask : t);
      }
      else if (action === 'delete') {
        await fetchData(`${API_BASE}/${id}`, { method: "DELETE" });
        updatedTasks = tasks.filter(t => t.id !== id);
      }
      else if (action === 'edit') {
        const updatedTask = await fetchData(`${API_BASE}/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: editText })
        });
        updatedTasks = tasks.map(t => t.id === id ? updatedTask : t);
        setEditingId(null);
        setEditText('');
      }

      setTasks(updatedTasks);
    } catch (err) {
      setError(`Failed to ${action} task`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-pink-50 p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="bg-pink-200 p-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-pink-800">To-Do List</h1>
          <button 
            onClick={fetchTasks}
            className="text-pink-700 hover:text-pink-900 text-sm font-medium"
            disabled={isLoading}
          >
            {isLoading ? 'Refreshing...' : 'Refresh'}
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
              onKeyPress={(e) => e.key === 'Enter' && task.trim() && handleTaskAction('add')}
              disabled={isLoading}
            />
            <button 
              onClick={() => task.trim() && handleTaskAction('add')}
              className="bg-pink-500 hover:bg-pink-600 text-white px-6 rounded-r-lg transition-colors duration-200 disabled:opacity-50"
              disabled={isLoading}
            >
              Add
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
              Error: {error} (using cached data)
            </div>
          )}

          {isLoading && !tasks.length ? (
            <div className="text-center py-4 text-pink-600">Loading tasks...</div>
          ) : (
            <ul className="space-y-3">
              {tasks.map((t) => (
                <li key={t.id} className="flex justify-between items-center p-3 rounded-lg hover:bg-pink-50 transition-colors duration-150">
                  {editingId === t.id ? (
                    <div className="flex-grow flex items-center">
                      <input
                        type="text"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="border border-pink-300 p-2 flex-grow rounded-l-lg focus:outline-none focus:ring-2 focus:ring-pink-400"
                        onKeyPress={(e) => e.key === 'Enter' && editText.trim() && handleTaskAction('edit', t.id)}
                      />
                      <button 
                        onClick={() => editText.trim() && handleTaskAction('edit', t.id)}
                        className="bg-pink-500 hover:bg-pink-600 text-white px-4 rounded-r-lg transition-colors duration-200"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <>
                      <span 
                        onClick={() => handleTaskAction('toggle', t.id, { currentStatus: t.completed })}
                        className={`flex-grow cursor-pointer ${t.completed ? "line-through text-pink-400" : "text-pink-700"}`}
                      >
                        {t.text || t.title}
                      </span>
                      <div className="flex space-x-2">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingId(t.id);
                            setEditText(t.text || t.title);
                          }}
                          className="text-pink-500 hover:text-pink-700 transition-colors duration-150"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTaskAction('delete', t.id);
                          }} 
                          className="text-pink-500 hover:text-pink-700 transition-colors duration-150"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    </>
                  )}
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