import React, { useState, useEffect } from 'react';

const ToDo = () => {
  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load tasks from localStorage or API
  useEffect(() => {
    // Try to load from localStorage first
    const savedTasks = localStorage.getItem('todo-tasks');
    
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
      setIsLoading(false);
    } else {
      // Only fetch from API if no local data exists
      fetch('https://jsonplaceholder.typicode.com/todos?_limit=5') 
        .then(res => res.json())
        .then(data => {
          setTasks(data);
          localStorage.setItem('todo-tasks', JSON.stringify(data));
        })
        .finally(() => setIsLoading(false));
    }
  }, []);

  // Save to localStorage whenever tasks change
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem('todo-tasks', JSON.stringify(tasks));
    }
  }, [tasks, isLoading]);

  const addTask = () => {
    if (task.trim() === '') return;
    const newTask = {
      id: Date.now(),
      title: task,
      completed: false
    };
    setTasks([newTask, ...tasks]);
    setTask('');
  };

  const toggleComplete = (id) => {
    setTasks(tasks.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-pink-50 p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg overflow-hidden">
       
        <div className="bg-pink-200 p-6">
          <h1 className="text-2xl font-bold text-pink-800 text-center">To-Do List</h1>
        </div>
        
        
        <div className="p-6">
          <div className="flex mb-6">
            <input
              type="text"
              placeholder="Enter task..."
              value={task}
              onChange={(e) => setTask(e.target.value)}
              className="border border-pink-300 p-3 flex-grow rounded-l-lg focus:outline-none focus:ring-2 focus:ring-pink-400"
              onKeyPress={(e) => e.key === 'Enter' && addTask()}
            />
            <button 
              onClick={addTask}
              className="bg-pink-500 hover:bg-pink-600 text-white px-6 rounded-r-lg transition-colors duration-200"
            >
              Add
            </button>
          </div>

          {isLoading ? (
            <div className="text-center py-4 text-pink-600">Loading tasks...</div>
          ) : (
            <ul className="space-y-3">
              {tasks.map((t) => (
                <li 
                  key={t.id} 
                  className="flex justify-between items-center p-3 rounded-lg hover:bg-pink-50 transition-colors duration-150"
                >
                  <span 
                    onClick={() => toggleComplete(t.id)}
                    className={`flex-grow cursor-pointer ${t.completed ? "line-through text-pink-400" : "text-pink-700"}`}
                  >
                    {t.title}
                  </span>
                  <button 
                    onClick={() => deleteTask(t.id)} 
                    className="text-pink-500 hover:text-pink-700 ml-4 transition-colors duration-150"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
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