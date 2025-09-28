import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { TaskCard } from './TaskCard';

// 타입을 index.tsx와 동일하게 정의합니다.
type Task = {
  id: number;
  list_id: number;
  user_id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  created_at: string;
};

type ColumnProps = {
  id: number;
  title: string;
  tasks: Task[];
  onDeleteTask: (taskId: number) => void; // 삭제 함수를 prop으로 받음
  onUpdateTask: (updatedTask: Task) => void; // 업데이트 함수를 prop으로 받음
};

export function Column({ id, title, tasks, onDeleteTask, onUpdateTask }: ColumnProps) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div ref={setNodeRef} className="bg-gray-200 dark:bg-gray-800 rounded-lg p-4 flex flex-col">
      <h2 className="font-bold text-xl mb-4">{title}</h2>
      <div className="space-y-4 flex-grow">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onDelete={onDeleteTask} onUpdate={onUpdateTask} /> // onUpdateTask 전달
          ))}
        </SortableContext>
        {tasks.length === 0 && (
          <p className="text-sm text-gray-500">No tasks yet.</p>
        )}
      </div>
      {/* AddTaskDialog가 여기에 위치하게 됩니다. */}
    </div>
  );
}
