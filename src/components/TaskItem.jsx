import { memo } from 'react';
import { Link } from 'react-router';

export const TaskItem = memo(function TaskItem({ task, onToggle, onRemove }) {
  console.log('Рисуем задачу:', task.text);
  return (
    <li className={(task.done ? 'done' : '') + (task.pending ? 'pending' : '')}>
      <input 
        type="checkbox" 
        checked={task.done} 
        onChange={() => onToggle(task.id)} 
      />
      <span><Link to={'/tasks/' + task.id}>{task.text}</Link></span>
      <button onClick={() => onRemove(task.id)}>×</button>
    </li>
  );
});
