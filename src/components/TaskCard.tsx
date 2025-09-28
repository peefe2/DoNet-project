import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { EditTaskDialog } from './EditTaskDialog';
import { Button } from "@/components/ui/button";

// Task 타입을 index.tsx와 동일하게 정의합니다.
type Task = {
  id: number;
  list_id: number;
  user_id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  created_at: string;
};

type TaskCardProps = {
  task: Task;
  onDelete: (taskId: number) => void; // 삭제 함수를 prop으로 받음
  onUpdate: (updatedTask: Task) => void; // 업데이트 함수를 prop으로 받음
};

export function TaskCard({ task, onDelete, onUpdate }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: task.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div className="relative bg-white dark:bg-gray-700 p-3 rounded-md shadow group flex flex-col">
      <div // This is the draggable part
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing min-h-0 pr-8" // Removed flex-grow, added min-h-0
      >
        <p className="font-medium">{task.title}</p>
        {task.description && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{task.description}</p>}
        {task.due_date && <p className="text-xs text-gray-400 mt-2">Due: {task.due_date}</p>}
      </div>

      {/* Edit Button */}
      <EditTaskDialog task={task} onTaskUpdated={onUpdate}>
        <Button 
          variant="ghost" 
          size="icon" 
          className="absolute top-0 right-8 opacity-0 group-hover:opacity-100 transition-opacity z-50"
          onClick={(e) => e.stopPropagation()} // Prevent drag on click
        >
          Edit
        </Button>
      </EditTaskDialog>

      {/* Delete Button */}
      <button 
        onClick={(e) => {
          e.stopPropagation(); // 드래그 이벤트가 함께 실행되는 것을 방지
          onDelete(task.id);
        }}
        className="absolute top-0 right-0 bg-red-500 text-white text-2xl font-bold p-2 z-50"
        aria-label="Delete task"
      >
        X
      </button>
    </div>
  );
}
