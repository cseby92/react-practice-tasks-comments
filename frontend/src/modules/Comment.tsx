import {useEffect, useState} from "react";
import {Loading} from "./Loading.tsx";

export type Comment = {
    id: number;
    taskId: number;
    author: string;
    content: string;
    createdAt: string;
};

export default function Comments(props: { id: number }) {
    const [comments, setComments] = useState<Array<Comment>>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [author, setAuthor] = useState('');
    const [content, setContent] = useState('');

    async function fetchComments() {
        setIsLoading(true);
        const response = await fetch(`http://localhost:3001/task/${props.id}/comments`);
        const data = await response.json();
        setComments(data);
        setIsLoading(false);
    }

    async function handleAddComment() {
        if (!author.trim() || !content.trim()) {
            alert('Author and comment content are required.');
            return;
        }

        const newComment = { author, content };

        try {
            const response = await fetch(`http://localhost:3001/task/${props.id}/comment`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newComment),
            });

            if (!response.ok) {
                throw new Error(`Failed to add comment: ${response.status}`);
            }

            const created = await response.json();
            setComments(prev => [...prev, created]);
            setAuthor('');
            setContent('');
        } catch (error) {
            console.error(error);
        }
    }

    useEffect(() => {
        fetchComments();
    }, [props.id]);

    return (<div>
        { isLoading ? <Loading /> :
            (<>
            <ul>
                {
                    comments.map((comment: Comment) => (
                        <li key={comment.id} style={{
                            border: '1px solid #eee',
                            borderRadius: '8px',
                            padding: '8px',
                            marginBottom: '8px',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '4px'
                        }}>
                            <div style={{ fontWeight: 'bold' }}>{comment.author}</div>
                            <div>{comment.content}</div>
                            <div style={{ fontSize: '0.8rem', color: '#666' }}>{new Date(comment.createdAt).toLocaleString()}</div>
                        </li>
                    ))

                }
            </ul>
                <div style={{ marginBottom: '1rem' }}>
                    <input
                        type="text"
                        placeholder="Author"
                        value={author}
                        onChange={(e) => setAuthor(e.target.value)}
                        style={{ marginRight: '8px', padding: '4px' }}
                    />
                    <input
                        type="text"
                        placeholder="Write a comment..."
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        style={{ marginRight: '8px', padding: '4px', width: '300px' }}
                    />
                    <button onClick={handleAddComment}>Add Comment</button>
                </div>
            </>)
        }
    </div>);
}