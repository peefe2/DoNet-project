import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { supabase } from "../lib/supabaseClient";
import { AddTaskDialog } from "@/components/AddTaskDialog";
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { Column } from "@/components/Column";

// Type definitions
type List = {
  id: number;
  title: string;
  created_at: string;
};

type Task = {
  id: number;
  list_id: number;
  user_id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  created_at: string;
};

export default function Home() {
  const [lists, setLists] = useState<List[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
      } else {
        fetchData();
      }
    };

    const fetchData = async () => {
      try {
        setLoading(true);
        const [listsResponse, tasksResponse] = await Promise.all([
          supabase.from('lists').select('*').order('id', { ascending: true }),
          supabase.from('tasks').select('*')
        ]);

        if (listsResponse.error) throw listsResponse.error;
        if (tasksResponse.error) throw tasksResponse.error;

        setLists(listsResponse.data || []);
        setTasks(tasksResponse.data || []);
      } catch (error: any) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    checkUser();
  }, [router]);

  const handleTaskAdded = (newTask: Task) => {
    setTasks(currentTasks => [...currentTasks, newTask]);
  };

  const handleDeleteTask = async (taskId: number) => {
    const originalTasks = tasks;
    setTasks(currentTasks => currentTasks.filter(task => task.id !== taskId));

    const { error } = await supabase.from('tasks').delete().eq('id', taskId);

    if (error) {
      console.error("Error deleting task:", error);
      alert("Error: Could not delete the task.");
      setTasks(originalTasks);
    }
  };

  const handleTaskUpdated = (updatedTask: Task) => {
    setTasks(currentTasks => currentTasks.map(task => 
      task.id === updatedTask.id ? updatedTask : task
    ));
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    console.log("Drag End Event:", event);
    console.log("Active ID (Task ID):", active.id);
    console.log("Over ID (Column ID):", over?.id);

    if (!over) return;

    const taskId = active.id as number;
    let newListId: number;

    // Determine the target list ID
    // over.id can be the ID of a droppable (column) or a sortable (task)
    // We need the ID of the column.
    // If dropped over a column, over.id is the column ID.
    // If dropped over a task, over.data.current?.sortable.containerId is the column ID.

    // Let's try to get the container ID from the over object's data first
    if (over.data.current?.sortable?.containerId) {
      newListId = over.data.current.sortable.containerId as number;
    } else if (over.data.current?.droppable?.id) {
      newListId = over.data.current.droppable.id as number;
    } else if (typeof over.id === 'number' && lists.some(list => list.id === over.id)) {
      // Fallback: if over.id is a number and it's a valid list ID
      newListId = over.id;
    }
    else {
      console.error("Could not determine new list ID from over object:", over);
      alert("Error: Could not determine target column.");
      return;
    }

    console.log("Task ID:", taskId);
    console.log("New List ID:", newListId);

    const currentTask = tasks.find(t => t.id === taskId);
    if (!currentTask || currentTask.list_id === newListId) {
      console.log("Task not found or moved to same list.");
      return;
    }

    // Optimistic UI update
    setTasks(tasks => tasks.map(t => 
      t.id === taskId ? { ...t, list_id: newListId } : t
    ));

    // Database update
    const { error } = await supabase
      .from('tasks')
      .update({ list_id: newListId })
      .eq('id', taskId);

    if (error) {
      console.error("Error updating task:", error);
      // Revert UI on error
      setTasks(tasks => tasks.map(t => 
        t.id === taskId ? { ...t, list_id: currentTask.list_id } : t
      ));
      alert("Error: Could not move the task.");
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div className="flex flex-col h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-8">
        <header className="mb-8">
          <div className="flex justify-center">
            <img src="/logo.png" alt="DoNet Logo" style={{ width : '200PX', height: '160px' }} />
          </div>
        </header>
        
        <main className="overflow-y-auto">
          {error && <p className="text-center text-red-500">Error: {error}</p>}
          
          {!error && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {lists.map((list) => (
                <div key={list.id}>
                  <Column 
                    id={list.id}
                    title={list.title} 
                    tasks={tasks.filter(task => task.list_id === list.id)}
                    onDeleteTask={handleDeleteTask}
                    onUpdateTask={handleTaskUpdated} // Pass update handler
                  />
                  <AddTaskDialog listId={list.id} onTaskAdded={handleTaskAdded} />
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </DndContext>
  );
}
