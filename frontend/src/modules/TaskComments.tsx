import {useEffect, useState} from "react";
import {Loading} from "./Loading.tsx";
import Comments from "./Comment.tsx";

export type Task = {
    id: number;
    title: string;
    completed: boolean;
    createdAt: string;
};


export default function TaskComments() {
    const [isLoading, setIsLoading] = useState(false)
    const [tasks, setTasks] = useState<Array<Task>>([]);
    const [showCommentId, setShowCommentId] = useState<number|null>(null);
    const [newTitle, setNewTitle] = useState('');

    async function handleAddTask() {
        if (!newTitle.trim()) return; // validáció

        try {
            const response = await fetch('http://localhost:3001/task', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: newTitle, completed: false }),
            });

            const createdTask = await response.json();
            console.log(createdTask);

            setTasks(prev => [...prev, createdTask]);
            setNewTitle('');
        } catch (error) {
            console.error(error);
        }
    }

    async function handleToggle(id: number, checked: boolean) {
        try {
            await fetch(`http://localhost:3001/task/${id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ completed: checked }),
            });

            setTasks((prev) =>
                prev.map((t) =>
                    t.id === id ? { ...t, completed: checked } : t
                )
            );
        } catch (e) {
            if(e instanceof Error) {
                console.log('error', e.message);
            }
        }

    }

    async function fetchAllComments() {
        setIsLoading(true);
        const response = await fetch('http://localhost:3001/tasks');
        const commentData = await response.json();
        setTasks(commentData);
        setIsLoading(false);
    }



    useEffect(() => {
        fetchAllComments();
    },[]);

    return (<>
        {isLoading ?
            <Loading /> :
            (
                <>
                    {showCommentId && <Comments id={showCommentId}></Comments>}
                    <ul>
                        {
                            tasks.map((task) => (
                                <li key={task.id} style={{display: 'grid', gridTemplateColumns: '100px 1fr 150px', gap: '10px', padding: '5px 0', borderBottom: '1px solid #eee'}}>
                                    <div>{task.title}</div>
                                    <div>{new Date(task.createdAt).toISOString()}</div>
                                    <input type='checkBox'   checked={task.completed}
                                           onChange={(e) => handleToggle(task.id, e.target.checked)}
                                    />
                                    <button onClick={() => showCommentId === task.id ? setShowCommentId(null) : setShowCommentId(task.id)}>Show comments</button>
                                </li>
                            ))
                        }
                    </ul>
                    <div style={{ marginBottom: '1rem' }}>
                        <input
                            type="text"
                            placeholder="New task title"
                            value={newTitle}
                            onChange={e => setNewTitle(e.target.value)}
                            style={{ marginRight: '8px', padding: '4px' }}
                        />
                        <button onClick={handleAddTask}>Add Task</button>
                    </div>
                </>
            )
        }
    </>)

}