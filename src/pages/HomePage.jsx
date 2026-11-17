import { useCallback, useTransition, useState, useMemo, useRef, useDeferredValue, useOptimistic, Suspense } from 'react';
import { useSearchParams } from 'react-router';
import { useTasks } from '../TasksContext.jsx';
import { AddTaskForm } from '../components/AddTaskForm.jsx';
import { TaskList } from '../components/TaskList.jsx';
import { SearchBox } from '../components/SearchBox.jsx';

// Пункт 2: Добавление новых импортов
import { fetchTip } from '../api.js';
import { TipOfDark as TipOfDay } from '../components/TipOfDay.jsx';

// Пункт 3: Создание обещания (Promise) строго ВНЕ компонента
const tipPromise = fetchTip();

function makeTestTasks() {
  return Array.from({ length: 2000 }, (_, i) => ({
    id: 'test-' + Date.now() + '-' + i,
    text: 'Тестовая задача ' + (i + 1),
    done: false,
  }));
}

export default function HomePage() {
  const { tasks, dispatch } = useTasks();
  const [isPending, startTransition] = useTransition();
  const [searchParams, setSearchParams] = useSearchParams();
  const raw = searchParams.get('filter');
  const filter = ['active', 'done'].includes(raw) ? raw : 'all';
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const searchRef = useRef(null);

  const [optimisticTasks, addOptimisticTask] = useOptimistic(tasks, (current, newTask) => [
    ...current,
    { ...newTask, pending: true },
  ]);

  function changeFilter(key) {
    startTransition(() => setSearchParams(key === 'all' ? {} : { filter: key }));
  }

  const handleAdd = useCallback((task) => {
    dispatch({ type: 'add', task });
  }, [dispatch]);

  const handleToggleTask = useCallback((id) => {
    dispatch({ type: 'toggle', id });
  }, [dispatch]);

  const handleRemoveTask = useCallback((id) => {
    dispatch({ type: 'remove', id });
  }, [dispatch]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.done).length;
    return { total, completed };
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return optimisticTasks.filter((t) => {
      const byFilter = filter === 'all' || (filter === 'done' ? t.done : !t.done);
      return byFilter && t.text.toLowerCase().includes(q);
    });
  }, [optimisticTasks, deferredQuery, filter]);

  return (
    <>
      {/* Пункт 4: Добавление Suspense строго под строкой со статусом сети */}
      <Suspense fallback={<p className="muted">Загружаем совет...</p>}>
        <TipOfDay tipPromise={tipPromise} />
      </Suspense>

      <AddTaskForm onAdd={handleAdd} onOptimisticAdd={addOptimisticTask} />

      <div className="filter-buttons">
        <button
          className={filter === 'all' ? 'active' : ''}
          onClick={() => changeFilter('all')}
        >
          Все
        </button>
        <button
          className={filter === 'active' ? 'active' : ''}
          onClick={() => changeFilter('active')}
        >
          Активные
        </button>
        <button
          className={filter === 'done' ? 'active' : ''}
          onClick={() => changeFilter('done')}
        >
          Готовые
        </button>
      </div>

      <div className="toolbar">
        <SearchBox ref={searchRef} value={query} onChange={setQuery} />
        <button onClick={() => searchRef.current.clear()}>Сбросить</button>
      </div>

      <p className="muted">
        Всего: {tasks.length}, выполнено: {stats.completed}
        {isPending && ' . . . обновляем . . .'}
      </p>

      <TaskList
        tasks={visibleTasks}
        onToggle={handleToggleTask}
        onRemove={handleRemoveTask}
      />

      <div className="toolbar">
        <button onClick={() => dispatch({ type: 'clearDone' })}>
          Удалить выполненные
        </button>
        <button onClick={() => dispatch({ type: 'addMany', tasks: makeTestTasks() })}>
          +2000 тестовых
        </button>
        <button onClick={() => dispatch({ type: 'clearAll' })}>
          Удалить все
        </button>
      </div>
    </>
  );
}
