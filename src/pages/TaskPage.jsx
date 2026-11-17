import { Link, useParams } from 'react-router';
import { useTasks } from '../TasksContext.jsx';

export default function TaskPage() {
  const { id } = useParams();
  const { tasks, dispatch } = useTasks();
  const task = tasks.find((t) => String(t.id) === id);

  if (!task) {
    return (
      <section>
        <p>Задача не найдена.</p>
        <Link to="/">← К списку</Link>
      </section>
    );
  }

  return (
    <section>
      <h2>{task.text}</h2>
      <p>Статус: {task.done ? 'выполнена' : 'не выполнена'}</p>
      <button onClick={() => dispatch({ type: 'toggle', id: task.id })}>
        {task.done ? 'Вернуть в работу' : 'Отметить выполненной'}
      </button>
      <div>
        <Link className="back" to="/">← К списку</Link>
      </div>
    </section>
  );
}
