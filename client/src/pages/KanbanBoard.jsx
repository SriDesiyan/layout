import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { useAuth } from '../contexts/useAuth';
import { useSocket } from '../contexts/useSocket';
import api from '../services/http';
import { format } from 'date-fns';

const ITEM_TYPE = 'BLOCK';
const COLUMNS = ['Not Started', 'In Progress', 'DRC', 'LVS', 'Review', 'Completed'];

const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`fixed bottom-4 right-4 p-4 rounded shadow-lg text-white font-semibold transition-opacity duration-300 ${
      type === 'error' ? 'bg-red-500' : 'bg-emerald-500'
    }`}>
      {message}
    </div>
  );
};

const KanBanCard = ({ block, index, moveCard }) => {
  const { user } = useAuth();
  
  const [{ isDragging }, dragRef] = useDrag({
    type: ITEM_TYPE,
    item: { id: block._id, currentStatus: block.status, engineerId: block.assignedEngineer?._id },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const getPriorityColor = (priority) => {
    switch(priority?.toLowerCase()) {
      case 'high': return 'text-red-700 bg-red-50 border-red-200';
      case 'medium': return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'low': return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      default: return 'text-slate-600 bg-slate-100 border-slate-200';
    }
  };

  return (
    <div
      ref={dragRef}
      className={`p-4 mb-3 rounded-lg border border-slate-200 bg-white/70 backdrop-blur-md 
                  hover:bg-white hover:-translate-y-[2px] hover:shadow-md transition-all duration-200 ease-out cursor-grab active:cursor-grabbing
                  ${isDragging ? 'opacity-50 scale-95 shadow-none' : 'opacity-100 shadow-sm'}`}
    >
      <div className="flex justify-between items-start mb-3">
        <h4 className="font-semibold text-slate-800 truncate pr-2 tracking-tight">{block.blockName}</h4>
        <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-sm border ${getPriorityColor(block.priority || 'Medium')}`}>
          {block.complexity || 'Medium'}
        </span>
      </div>
      
      <div className="space-y-2 text-xs font-medium text-slate-500">
        <div className="flex justify-between items-center bg-slate-50 px-2 py-1.5 rounded">
          <span>Assigned</span>
          <span className="text-slate-700">{block.assignedEngineer?.displayName || 'Unassigned'}</span>
        </div>
        <div className="flex justify-between">
          <span>Tech Node</span>
          <span className="text-slate-700">{block.techNode || 'N/A'}</span>
        </div>
        <div className="flex justify-between">
          <span>Complexity</span>
          <span className="text-slate-700">{block.complexity}</span>
        </div>
        <div className="flex justify-between">
          <span>ETA</span>
          <span className="text-slate-700">{block.estimatedHours} hrs</span>
        </div>
      </div>
    </div>
  );
};

const KanbanColumn = ({ status, blocks, onDropBlock }) => {
  const [{ isOver, canDrop }, dropRef] = useDrop({
    accept: ITEM_TYPE,
    drop: (item) => onDropBlock(item, status),
    canDrop: (item) => true,
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    })
  });

  return (
    <div className="flex flex-col flex-shrink-0 w-80 bg-slate-100/50 border border-slate-200/60 rounded-xl overflow-hidden h-[calc(100vh-140px)] shadow-sm">
      <div className="px-4 py-4 bg-gradient-to-b from-white/80 to-white/40 border-b border-slate-200 sticky top-0 z-10 backdrop-blur-xl">
        <div className="flex justify-between items-baseline mb-3">
          <h3 className="font-bold text-slate-800 tracking-tight text-sm">{status}</h3>
          <span className="bg-slate-200 text-slate-600 text-xs font-bold px-2.5 py-0.5 rounded-full">
            {blocks.length} blocks
          </span>
        </div>
        {blocks.length > 0 && (
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-100/60 rounded px-2 py-1.5">
              <p className="text-slate-500 font-semibold">Hours</p>
              <p className="font-bold text-slate-800">{blocks.reduce((sum, b) => sum + (b.estimatedHours || 0), 0)}h</p>
            </div>
            <div className="bg-slate-100/60 rounded px-2 py-1.5">
              <p className="text-slate-500 font-semibold">Avg Complexity</p>
              <p className="font-bold text-slate-800">{blocks[0]?.complexity || 'Mixed'}</p>
            </div>
          </div>
        )}
      </div>

      <div
        ref={dropRef}
        className={`flex-1 p-3 overflow-y-auto custom-scrollbar transition-colors duration-200 ease-in-out ${
          isOver ? 'bg-cyan-100/30 outline-dashed outline-2 outline-cyan-400 outline-offset-[-4px]' : ''
        }`}
      >
        {blocks.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-12 px-3">
            <div className="text-4xl mb-3">📋</div>
            <p className="text-sm font-semibold text-slate-600">No layouts</p>
            <p className="text-xs text-slate-500 mt-1">in {status}</p>
            {status === 'Not Started' && (
              <p className="text-xs text-slate-400 mt-3 max-w-xs">Waiting for assignments or drag from another column</p>
            )}
          </div>
        ) : (
          blocks.map((block, i) => (
            <KanBanCard key={block._id} block={block} index={i} />
          ))
        )}
      </div>
    </div>
  );
};

export default function KanbanBoard() {
  const { user } = useAuth();
  const socket = useSocket();
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const fetchBlocks = async () => {
    try {
      const res = await api.get('/blocks');
      setBlocks(res.data);
    } catch (error) {
      showToast('Failed to load blocks', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlocks();
    
    if (socket) {
      socket.on('status_changed', fetchBlocks);
      socket.on('block_created', fetchBlocks);
      socket.on('assignment_changed', fetchBlocks);
    }
    
    return () => {
      if (socket) {
        socket.off('status_changed', fetchBlocks);
        socket.off('block_created', fetchBlocks);
        socket.off('assignment_changed', fetchBlocks);
      }
    };
  }, [socket]);

  const isValidTransition = (current, target, isManager) => {
    const validTransitions = {
      'Not Started': ['In Progress'],
      'In Progress': ['DRC'],
      'DRC': ['LVS'],
      'LVS': ['Review'],
      'Review': ['Completed']
    };
    
    if (isManager && current === 'Review' && target === 'In Progress') {
      return true;
    }
    
    return validTransitions[current]?.includes(target);
  };

  const onDropBlock = async (item, targetStatus) => {
    if (item.currentStatus === targetStatus) return;

    if (user.role === 'Engineer' && item.engineerId !== user._id) {
      return showToast('Only assigned engineer can move this block', 'error');
    }

    if (!isValidTransition(item.currentStatus, targetStatus, user.role === 'Manager')) {
      return showToast('Invalid workflow transition', 'error');
    }
    
    try {
      setBlocks(prev => prev.map(b => 
        b._id === item.id ? { ...b, status: targetStatus } : b
      ));

      if (user.role === 'Manager' && targetStatus === 'Completed' && item.currentStatus === 'Review') {
        await api.post(`/blocks/${item.id}/approve`, { comment: 'Approved via Kanban' });
      } else if (user.role === 'Manager' && targetStatus === 'In Progress' && item.currentStatus === 'Review') {
        await api.post(`/blocks/${item.id}/reject`, { comment: 'Rejected via Kanban' });
      } else {
        await api.put(`/blocks/${item.id}/status`, { status: targetStatus });
      }
      
      showToast('Status updated');
    } catch (error) {
      fetchBlocks();
      showToast(error.response?.data?.error || 'Move failed', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-60px)] items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-slate-300 border-t-emerald-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="h-[calc(100vh-60px)] bg-slate-50 overflow-hidden flex flex-col">
        <div className="px-8 py-5 border-b border-slate-200 bg-white flex-shrink-0">
          <h1 className="text-2xl font-semibold text-slate-800 tracking-tight">Workflow Board</h1>
        </div>
        
        <div className="flex-1 overflow-x-auto overflow-y-hidden p-6 custom-scrollbar bg-slate-50/50">
          <div className="flex gap-6 h-full w-max">
            {COLUMNS.map(status => (
              <KanbanColumn 
                key={status} 
                status={status} 
                blocks={blocks.filter(b => b.status === status)}
                onDropBlock={onDropBlock}
              />
            ))}
          </div>
        </div>
      </div>
      
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </DndProvider>
  );
}