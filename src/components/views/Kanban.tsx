import React, { useState, useEffect } from 'react';
import { 
  PlusCircle, 
  Building2, 
  Save, 
  X, 
  Trash2, 
  Edit2, 
  CheckCircle2, 
  MessageSquare, 
  Send,
  MoreVertical,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { Modal } from '@/src/components/common/Modal';
import { motion, AnimatePresence } from 'motion/react';

interface Task {
  id: string;
  title: string;
  description?: string;
  category: string;
  obra: string;
  date: string;
  status: 'Backlog' | 'Em Execução' | 'Em Revisão' | 'Bloqueadas' | 'Concluídas';
  completed?: boolean;
  employees?: string[];
}

interface Board {
  id: string;
  name: string;
  tasks: Task[];
}

interface Message {
  id: string;
  from: string;
  to: string;
  content: string;
  timestamp: string;
}

const EMPLOYEES = [
  { id: '1', name: 'João Silva', avatar: 'https://i.pravatar.cc/150?u=1' },
  { id: '2', name: 'Maria Santos', avatar: 'https://i.pravatar.cc/150?u=2' },
  { id: '3', name: 'Pedro Costa', avatar: 'https://i.pravatar.cc/150?u=3' },
  { id: '4', name: 'Ana Oliveira', avatar: 'https://i.pravatar.cc/150?u=4' },
];

const CATEGORIES = [
  'Engenharia',
  'Financeiro',
  'Administrativo',
  'Logística',
  'Jurídico',
  'Marketing',
  'RH',
  'TI',
  'Segurança',
  'Outros'
];

const BOARDS_MOCK: Board[] = [
  {
    id: 'board-1',
    name: 'Obras Atuais',
    tasks: [
      { 
        id: '1', 
        title: 'Projeto executivo fundações – Bloco C', 
        category: 'Engenharia', 
        obra: 'Parque das Flores', 
        date: '28 Mar', 
        status: 'Em Execução',
        completed: false,
        employees: ['1', '2']
      },
      { 
        id: '2', 
        title: 'Revisão de orçamento Q1', 
        category: 'Financeiro', 
        obra: 'Corporativo', 
        date: '30 Mar', 
        status: 'Backlog',
        completed: false,
        employees: ['3']
      },
    ]
  }
];

export function KanbanView() {
  const [boards, setBoards] = useState<Board[]>(BOARDS_MOCK);
  const [activeBoardId, setActiveBoardId] = useState<string>(BOARDS_MOCK[0].id);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isBoardModalOpen, setIsBoardModalOpen] = useState(false);
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingBoard, setEditingBoard] = useState<Board | null>(null);
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [messagingEmployee, setMessagingEmployee] = useState<typeof EMPLOYEES[0] | null>(null);
  const [messageContent, setMessageContent] = useState('');
  const [notifications, setNotifications] = useState<string[]>([]);
  const [obras, setObras] = useState<any[]>([]);

  useEffect(() => {
    const fetchObras = async () => {
      try {
        const response = await fetch('/api/obras');
        if (response.ok) {
          const data = await response.json();
          setObras(data);
        }
      } catch (error) {
        console.error('Error fetching obras:', error);
      }
    };
    fetchObras();
  }, []);

  const activeBoard = boards.find(b => b.id === activeBoardId) || boards[0];

  const handleAddOrEditTask = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const taskData: Partial<Task> = {
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      category: formData.get('category') as string,
      obra: formData.get('obra') as string,
      status: formData.get('status') as any || 'Backlog',
      employees: selectedEmployees,
    };

    if (editingTask) {
      setBoards(prev => prev.map(board => 
        board.id === activeBoardId 
          ? { 
              ...board, 
              tasks: board.tasks.map(t => t.id === editingTask.id ? { ...t, ...taskData } : t) 
            }
          : board
      ));
    } else {
      const newTask: Task = {
        id: Math.random().toString(36).substr(2, 9),
        title: taskData.title!,
        description: taskData.description,
        category: taskData.category!,
        obra: taskData.obra!,
        date: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
        status: taskData.status!,
        completed: false,
        employees: taskData.employees,
      };
      setBoards(prev => prev.map(board => 
        board.id === activeBoardId 
          ? { ...board, tasks: [...board.tasks, newTask] }
          : board
      ));
    }

    setIsTaskModalOpen(false);
    setEditingTask(null);
    setSelectedEmployees([]);
  };

  const handleAddOrEditBoard = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;

    if (editingBoard) {
      setBoards(prev => prev.map(b => b.id === editingBoard.id ? { ...b, name } : b));
    } else {
      const newBoard: Board = {
        id: `board-${Date.now()}`,
        name,
        tasks: []
      };
      setBoards(prev => [...prev, newBoard]);
      setActiveBoardId(newBoard.id);
    }
    setIsBoardModalOpen(false);
    setEditingBoard(null);
  };

  const handleDeleteBoard = (boardId: string) => {
    if (boards.length <= 1) return;
    setBoards(prev => prev.filter(b => b.id !== boardId));
    if (activeBoardId === boardId) {
      setActiveBoardId(boards.find(b => b.id !== boardId)!.id);
    }
  };

  const handleDeleteTask = (taskId: string) => {
    setBoards(prev => prev.map(board => 
      board.id === activeBoardId 
        ? { ...board, tasks: board.tasks.filter(t => t.id !== taskId) }
        : board
    ));
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDrop = (e: React.DragEvent, newStatus: Task['status']) => {
    const taskId = e.dataTransfer.getData('taskId');
    setBoards(prev => prev.map(board => 
      board.id === activeBoardId 
        ? { 
            ...board, 
            tasks: board.tasks.map(task => 
              task.id === taskId ? { ...task, status: newStatus } : task
            ) 
          }
        : board
    ));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const toggleTaskCompletion = (taskId: string) => {
    setBoards(prev => prev.map(board => {
      if (board.id !== activeBoardId) return board;
      
      const updatedTasks = board.tasks.map(task => {
        if (task.id === taskId) {
          const newCompleted = !task.completed;
          if (newCompleted) {
            // Notify involved users
            const involvedNames = task.employees?.map(id => EMPLOYEES.find(e => e.id === id)?.name).filter(Boolean).join(', ');
            const notification = `Tarefa "${task.title}" concluída! Todos os envolvidos (${involvedNames}) foram notificados.`;
            setNotifications(prev => [notification, ...prev].slice(0, 5));
          }
          return { ...task, completed: newCompleted };
        }
        return task;
      });
      
      return { ...board, tasks: updatedTasks };
    }));
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messagingEmployee || !messageContent.trim()) return;
    
    const notification = `Mensagem enviada para ${messagingEmployee.name}: "${messageContent}"`;
    setNotifications(prev => [notification, ...prev].slice(0, 5));
    
    setIsMessageModalOpen(false);
    setMessageContent('');
    setMessagingEmployee(null);
  };

  const columns: Task['status'][] = ['Backlog', 'Em Execução', 'Em Revisão', 'Bloqueadas', 'Concluídas'];
  const columnColors: Record<Task['status'], string> = {
    'Backlog': '#94a3b8',
    'Em Execução': '#3b82f6',
    'Em Revisão': '#f59e0b',
    'Bloqueadas': '#ef4444',
    'Concluídas': '#10b981'
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      {/* Notifications Area */}
      <div className="fixed top-24 right-6 z-50 space-y-2 pointer-events-none">
        <AnimatePresence>
          {notifications.map((note, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border-l-4 border-accent-primary p-4 rounded-xl shadow-xl pointer-events-auto max-w-sm flex items-start gap-3"
            >
              <div className="w-8 h-8 bg-accent-primary/10 rounded-full flex items-center justify-center text-accent-primary flex-shrink-0">
                <CheckCircle2 size={16} />
              </div>
              <p className="text-[11px] font-bold text-text-primary leading-relaxed">{note}</p>
              <button 
                onClick={() => setNotifications(prev => prev.filter((_, idx) => idx !== i))}
                className="text-slate-300 hover:text-slate-500"
              >
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-accent-primary font-bold mb-1.5">⬡ Gerenciamento · Kanban</div>
          <div className="flex items-center gap-3">
            <h2 className="font-display text-[30px] tracking-[2.5px] text-text-primary leading-[1.1]">{activeBoard.name}</h2>
            <button 
              onClick={() => {
                setEditingBoard(activeBoard);
                setIsBoardModalOpen(true);
              }}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition-all"
              title="Editar Quadro"
            >
              <Edit2 size={16} />
            </button>
            <button 
              onClick={() => handleDeleteBoard(activeBoard.id)}
              className="p-1.5 hover:bg-red-50 rounded-lg text-red-400 transition-all"
              title="Excluir Quadro"
              disabled={boards.length <= 1}
            >
              <Trash2 size={16} />
            </button>
          </div>
          <div className="flex items-center gap-2 mt-2">
            {boards.map(board => (
              <button
                key={board.id}
                onClick={() => setActiveBoardId(board.id)}
                className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all border ${
                  activeBoardId === board.id
                    ? 'bg-accent-primary text-white border-accent-primary shadow-sm shadow-accent-primary/20'
                    : 'bg-white text-text-muted border-slate-200 hover:border-slate-300'
                }`}
              >
                {board.name}
              </button>
            ))}
            <button 
              onClick={() => {
                setEditingBoard(null);
                setIsBoardModalOpen(true);
              }}
              className="w-6 h-6 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center hover:bg-accent-primary hover:text-white transition-all"
              title="Novo Quadro"
            >
              <PlusCircle size={14} />
            </button>
          </div>
        </div>
        <button 
          onClick={() => {
            setEditingTask(null);
            setSelectedEmployees([]);
            setIsTaskModalOpen(true);
          }}
          className="btn-save flex items-center gap-2 shadow-lg shadow-accent-primary/20 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl"
        >
          <PlusCircle size={14} /> Nova Tarefa
        </button>
      </div>
      
      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-5 overflow-x-auto pb-6 scrollbar-thin scrollbar-thumb-slate-200">
        {columns.map((col: Task['status']) => (
          <KanbanColumn 
            key={col}
            title={col} 
            color={columnColors[col]} 
            tasks={activeBoard.tasks.filter(t => t.status === col)} 
            onDrop={(e: any) => handleDrop(e, col)}
            onDragOver={handleDragOver}
            onDragStart={handleDragStart}
            onToggleComplete={toggleTaskCompletion}
            onEditTask={(task: Task) => {
              setEditingTask(task);
              setSelectedEmployees(task.employees || []);
              setIsTaskModalOpen(true);
            }}
            onDeleteTask={handleDeleteTask}
            onMessageEmployee={(emp: typeof EMPLOYEES[0]) => {
              setMessagingEmployee(emp);
              setIsMessageModalOpen(true);
            }}
          />
        ))}
      </div>

      {/* Task Modal */}
      <Modal 
        isOpen={isTaskModalOpen} 
        onClose={() => setIsTaskModalOpen(false)}
        title={editingTask ? "Editar Tarefa" : "Nova Tarefa"}
        size="md"
      >
        <form onSubmit={handleAddOrEditTask} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Título da Tarefa</label>
              <input 
                name="title" 
                className="form-input" 
                placeholder="O que precisa ser feito?" 
                defaultValue={editingTask?.title}
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Descrição</label>
              <textarea 
                name="description" 
                className="form-input min-h-[80px] resize-none" 
                placeholder="Detalhes da tarefa..." 
                defaultValue={editingTask?.description}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Categoria</label>
                <select 
                  name="category" 
                  className="form-input" 
                  defaultValue={editingTask?.category}
                  required 
                >
                  <option value="" disabled>Selecione...</option>
                  {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Obra</label>
                <select 
                  name="obra" 
                  className="form-input" 
                  defaultValue={editingTask?.obra}
                  required 
                >
                  <option value="" disabled>Selecione...</option>
                  {obras.length > 0 ? (
                    obras.map(obra => <option key={obra.id} value={obra.nome}>{obra.nome}</option>)
                  ) : (
                    <option value={editingTask?.obra}>{editingTask?.obra || 'Carregando obras...'}</option>
                  )}
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Status</label>
              <select name="status" className="form-input" defaultValue={editingTask?.status}>
                {columns.map(col => <option key={col} value={col}>{col}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Funcionários Envolvidos</label>
              <div className="flex flex-wrap gap-2">
                {EMPLOYEES.map(emp => (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => {
                      setSelectedEmployees(prev => 
                        prev.includes(emp.id) 
                          ? prev.filter(id => id !== emp.id)
                          : [...prev, emp.id]
                      );
                    }}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all ${
                      selectedEmployees.includes(emp.id)
                        ? 'bg-accent-primary/10 border-accent-primary text-accent-primary'
                        : 'bg-white border-slate-200 text-text-muted hover:border-slate-300'
                    }`}
                  >
                    <img src={emp.avatar} alt={emp.name} className="w-5 h-5 rounded-full" referrerPolicy="no-referrer" />
                    <span className="text-[10px] font-bold">{emp.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setIsTaskModalOpen(false)} className="btn-cancel px-6 h-11 rounded-xl font-bold text-[11px] uppercase tracking-wider">Cancelar</button>
            <button type="submit" className="btn-save px-8 h-11 rounded-xl font-bold text-[11px] uppercase tracking-wider shadow-lg shadow-accent-primary/20 flex items-center gap-2">
              <Save size={16} /> {editingTask ? "Salvar Alterações" : "Criar Tarefa"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Board Modal */}
      <Modal
        isOpen={isBoardModalOpen}
        onClose={() => setIsBoardModalOpen(false)}
        title={editingBoard ? "Editar Quadro" : "Novo Quadro"}
        size="sm"
      >
        <form onSubmit={handleAddOrEditBoard} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Nome do Quadro</label>
            <input 
              name="name" 
              className="form-input" 
              placeholder="Ex: Obras de Abril" 
              defaultValue={editingBoard?.name}
              required 
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setIsBoardModalOpen(false)} className="btn-cancel px-6 h-11 rounded-xl font-bold text-[11px] uppercase tracking-wider">Cancelar</button>
            <button type="submit" className="btn-save px-8 h-11 rounded-xl font-bold text-[11px] uppercase tracking-wider shadow-lg shadow-accent-primary/20 flex items-center gap-2">
              <Save size={16} /> {editingBoard ? "Salvar" : "Criar Quadro"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Message Modal */}
      <Modal
        isOpen={isMessageModalOpen}
        onClose={() => setIsMessageModalOpen(false)}
        title={`Enviar mensagem para ${messagingEmployee?.name}`}
        size="sm"
      >
        <form onSubmit={handleSendMessage} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Mensagem</label>
            <textarea 
              className="form-input min-h-[120px] resize-none" 
              placeholder="Digite sua mensagem..."
              value={messageContent}
              onChange={(e) => setMessageContent(e.target.value)}
              required 
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setIsMessageModalOpen(false)} className="btn-cancel px-6 h-11 rounded-xl font-bold text-[11px] uppercase tracking-wider">Cancelar</button>
            <button type="submit" className="btn-save px-8 h-11 rounded-xl font-bold text-[11px] uppercase tracking-wider shadow-lg shadow-accent-primary/20 flex items-center gap-2">
              <Send size={16} /> Enviar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function KanbanColumn({ title, color, tasks, onDrop, onDragOver, onDragStart, onToggleComplete, onEditTask, onDeleteTask, onMessageEmployee }: any) {
  return (
    <div 
      className="bg-slate-50/50 border border-slate-200 rounded-3xl p-4 flex flex-col gap-4 min-w-[260px] shadow-sm"
      onDrop={onDrop}
      onDragOver={onDragOver}
    >
      <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
        <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: color }} />
        <span className="text-[11px] font-bold tracking-[1.5px] uppercase text-text-secondary flex-1">{title}</span>
        <span className="bg-white border border-slate-200 text-text-muted text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm">{tasks.length}</span>
      </div>
      <div className="space-y-3 min-h-[100px]">
        {tasks.map((task: Task) => (
          <div 
            key={task.id} 
            draggable
            onDragStart={(e) => onDragStart(e, task.id)}
            className={`bg-white border rounded-2xl p-4 shadow-sm hover:shadow-md transition-all cursor-grab active:cursor-grabbing group relative ${
              task.completed ? 'border-green-200 bg-green-50/20 opacity-75' : 'border-slate-200 hover:border-accent-primary/30'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className={`text-[9px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border ${
                task.completed 
                  ? 'bg-green-100 text-green-700 border-green-200' 
                  : 'bg-blue-50 text-blue-600 border-blue-100'
              }`}>
                {task.category}
              </span>
              <div className="flex items-center gap-2">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 mr-1">
                  <button onClick={() => onEditTask(task)} className="p-1 text-slate-400 hover:text-accent-primary transition-colors">
                    <Edit2 size={12} />
                  </button>
                  <button onClick={() => onDeleteTask(task.id)} className="p-1 text-slate-400 hover:text-red-500 transition-colors">
                    <Trash2 size={12} />
                  </button>
                </div>
                <span className="text-[9.5px] text-text-muted font-bold font-mono">{task.date}</span>
                <input 
                  type="checkbox" 
                  checked={task.completed} 
                  onChange={() => onToggleComplete(task.id)}
                  className="w-3.5 h-3.5 rounded border-slate-300 text-accent-primary focus:ring-accent-primary cursor-pointer"
                  title="Marcar como concluída"
                />
              </div>
            </div>
            
            <div className={`text-xs font-bold leading-relaxed mb-1 transition-colors ${
              task.completed ? 'text-text-muted line-through' : 'text-text-primary group-hover:text-accent-primary'
            }`}>
              {task.title}
            </div>

            {task.description && (
              <div className="text-[10px] text-text-muted line-clamp-2 mb-3 leading-relaxed">
                {task.description}
              </div>
            )}

            <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-100">
              <div className="text-[10px] text-text-muted flex items-center gap-2 font-medium">
                <Building2 size={12} className="text-accent-primary" /> {task.obra}
              </div>
              
              <div className="flex -space-x-2">
                {task.employees?.map(empId => {
                  const emp = EMPLOYEES.find(e => e.id === empId);
                  return emp ? (
                    <div key={empId} className="relative group/emp">
                      <img 
                        src={emp.avatar} 
                        alt={emp.name} 
                        title={emp.name}
                        className="w-6 h-6 rounded-full border-2 border-white shadow-sm cursor-pointer hover:scale-110 transition-transform"
                        referrerPolicy="no-referrer"
                        onClick={() => onMessageEmployee(emp)}
                      />
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[8px] px-2 py-1 rounded opacity-0 group-hover/emp:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                        Clique para enviar mensagem
                      </div>
                    </div>
                  ) : null;
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

