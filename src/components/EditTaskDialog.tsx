import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogPortal, // DialogPortal 임포트
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from '../lib/supabaseClient';

type Task = {
  id: number;
  list_id: number;
  user_id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  created_at: string;
};

type EditTaskDialogProps = {
  task: Task;
  onTaskUpdated: (updatedTask: Task) => void;
  children: React.ReactNode; // 트리거 요소를 받기 위함
};

export function EditTaskDialog({ task, onTaskUpdated, children }: EditTaskDialogProps) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [dueDate, setDueDate] = useState(task.due_date || '');
  const [isOpen, setIsOpen] = useState(false);

  // task prop이 변경될 때마다 내부 상태를 업데이트 (다이얼로그 재사용 시)
  useEffect(() => {
    setTitle(task.title);
    setDescription(task.description || '');
    setDueDate(task.due_date || '');
  }, [task]);

  const handleSave = async () => {
    if (!title.trim()) return; // 제목이 없으면 저장하지 않음

    const { data, error } = await supabase
      .from('tasks')
      .update({
        title: title,
        description: description,
        due_date: dueDate || null, // 빈 문자열이면 null로 저장
      })
      .eq('id', task.id)
      .select()
      .single(); // 업데이트된 객체를 바로 반환받음

    if (error) {
      console.error('Error updating task:', error);
      alert(error.message);
    } else {
      onTaskUpdated(data); // 부모 컴포넌트에 업데이트된 task 전달
      setIsOpen(false); // 다이얼로그 닫기
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogPortal> {/* DialogPortal 추가 */}
        <DialogContent className="fixed right-4 top-1/2 -translate-y-1/2 z-50 grid w-full max-w-lg gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-lg md:w-full">
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
            <DialogDescription>
              Make changes to your task here. Click save when you're done.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                Title
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">
                Description
              </Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="due-date" className="text-right">
                Due Date
              </Label>
              <Input
                id="due-date"
                type="date"
                value={dueDate} 
                onChange={(e) => setDueDate(e.target.value)}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <button onClick={handleSave} className="px-4 py-2 bg-blue-500 text-white rounded-md">Save changes</button>
          </DialogFooter>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}
