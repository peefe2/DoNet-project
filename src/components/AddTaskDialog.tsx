import { useState } from 'react';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from '../lib/supabaseClient';

// AddTaskDialog 컴포넌트가 받을 props 타입을 정의합니다.
type AddTaskDialogProps = {
  listId: number;
  onTaskAdded: (newTask: any) => void;
};

export function AddTaskDialog({ listId, onTaskAdded }: AddTaskDialogProps) {
  const [taskTitle, setTaskTitle] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const handleSave = async () => {
    if (!taskTitle.trim()) return; // 입력값이 없으면 저장하지 않음

    // 1. 현재 로그인된 사용자 정보 가져오기
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      alert('You must be logged in to add a task.');
      return;
    }

    // 2. tasks 테이블에 새로운 할 일 삽입
    const { data, error } = await supabase
      .from('tasks')
      .insert({ title: taskTitle, list_id: listId, user_id: user.id })
      .select()
      .single(); // single()을 사용해 삽입된 객체를 바로 반환받음

    if (error) {
      console.error('Error adding task:', error);
      alert(error.message);
    } else {
      console.log('Task added:', data);
      onTaskAdded(data); // 부모 컴포넌트(index.tsx)에 새 task 전달
      setTaskTitle(''); // 입력 필드 초기화
      setIsOpen(false); // 다이얼로그 닫기
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full mt-4">+ Add a card</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Task</DialogTitle>
          <DialogDescription>
            Enter the title for your new task.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="task-title" className="text-right">
              Title
            </Label>
            <Input
              id="task-title"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSave}>Save Task</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
