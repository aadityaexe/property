'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CheckCircle2, Clock, Calendar, Plus, Trash2, Edit } from 'lucide-react';
import { toast } from 'sonner';
import { AddTaskModal } from './AddTaskModal';

export function TasksTab() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchTasks = async (showLoading = true) => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/admin/tasks');
      const json = await res.json();
      if (res.ok) {
        setTasks(json.data);
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to load tasks');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const toggleTaskStatus = async (task: any) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      // Optimistic update
      setTasks(tasks.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
      
      const res = await fetch(`/api/v1/admin/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Task marked as ${newStatus}`);
    } catch (error) {
      // Revert on error
      toast.error('Failed to update task');
      fetchTasks();
    }
  };

  const deleteTask = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
      const res = await fetch(`/api/v1/admin/tasks/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error();
      toast.success('Task deleted');
      setTasks(tasks.filter(t => t.id !== id));
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700 border-red-200';
      case 'medium': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'low': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Task Management</h2>
          <p className="text-sm text-gray-500">Manage your to-dos, priorities, and deadlines.</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)} className="bg-[#004733] hover:bg-[#003324] text-white">
          <Plus className="h-4 w-4 mr-2" /> Add Task
        </Button>
      </div>

      <Card className="border border-gray-100 shadow-sm rounded-2xl overflow-hidden">
        <Table>
          <TableHeader className="bg-gray-50">
            <TableRow>
              <TableHead className="w-12 text-center">Status</TableHead>
              <TableHead>Task</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-gray-500">Loading tasks...</TableCell>
              </TableRow>
            ) : tasks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-gray-500">
                  <div className="flex flex-col items-center justify-center">
                    <CheckCircle2 className="h-10 w-10 text-gray-300 mb-2" />
                    <p className="text-sm font-medium">No tasks found</p>
                    <p className="text-xs">You're all caught up!</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              tasks.map((task) => (
                <TableRow key={task.id} className={task.status === 'completed' ? 'opacity-60 bg-gray-50/50' : ''}>
                  <TableCell className="text-center">
                    <button 
                      onClick={() => toggleTaskStatus(task)}
                      className={`h-5 w-5 rounded-md border flex items-center justify-center transition-colors ${
                        task.status === 'completed' ? 'bg-[#004733] border-[#004733] text-white' : 'border-gray-300 text-transparent hover:border-[#004733]'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className={`font-semibold ${task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                        {task.title}
                      </span>
                      {task.description && <span className="text-xs text-gray-500 truncate max-w-[400px] mt-0.5">{task.description}</span>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`capitalize text-[10px] ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-xs text-gray-500">
                      <Calendar className="h-3 w-3 mr-1.5" />
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No Date'}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => deleteTask(task.id)} className="h-8 w-8 text-gray-400 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <AddTaskModal 
        open={isAddModalOpen} 
        onOpenChange={setIsAddModalOpen} 
        onSuccess={fetchTasks} 
      />
    </div>
  );
}
