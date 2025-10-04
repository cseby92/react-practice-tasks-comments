import express, {RequestHandler} from "express";
import cors, {type CorsOptions} from 'cors';
import type { Request, Response } from "express-serve-static-core";
import taskRepository, {Task, Comment} from "./repository/TaskRepository";

export type TaskPostBody = Omit<Task, 'id'| 'createdAt' | 'completed'>;
export type CommentPostBody = Omit<Comment, 'id'| 'createdAt' | 'taskId'>;
export type TaskPatchBody = Partial<Pick<Task, 'title' | 'completed'>>;

const PORT = 3001;

const app = express();

const corsOptions: CorsOptions = {
    origin: 'http://localhost:5173',
};
app.use(cors(corsOptions) as unknown as RequestHandler);
app.use(express.json());

app.get('/tasks', async (req: Request, res: Response) => {
    const tasks = await taskRepository.getAllTasks();
    res.json(tasks);
})

app.post('/task', async (req: Request<object, object, TaskPostBody, object>, res: Response) => {
    const task: TaskPostBody  = req.body;
    const createdTask = await taskRepository.addTask(task);
    res.json(createdTask);
});

app.delete('/task/:id', async (req: Request<object, object, object, {id: string}>, res: Response) => {
    const id: number  = parseInt(req.query.id);
    if(isNaN(id)) {
        return res.status(400).send('Invalid request');
    }
    await taskRepository.deleteTaskWithComments(id);
    res.status(204);
});

app.patch('/task/:id', async (req: Request<{id: string}, object, TaskPatchBody, object>, res: Response) => {
    const task: TaskPatchBody  = req.body;
    const id: number  = parseInt(req.params.id);
    if(isNaN(id)) {
        return res.status(400).send('Invalid request');
    }
    const updatedTask = await taskRepository.updateTask(task, id);
    res.json(updatedTask);
});

app.post('/task/:id/comment', async (req: Request<{id: string}, object, CommentPostBody, object>, res: Response) => {
    const comment: CommentPostBody  = req.body;
    const taskId: number  = parseInt(req.params.id);
    if(isNaN(taskId)) {
        return res.status(400).send('Invalid request');
    }
    const createdComment = await taskRepository.addComment(taskId, comment);
    res.status(200).json(createdComment);
});

app.get('/task/:id/comments', async (req: Request<{id: string}, object, object, object>, res: Response) => {
    const taskId: number  = parseInt(req.params.id);
    if(isNaN(taskId)) {
        return res.status(400).send('Invalid request');
    }
    const comments = await taskRepository.getCommentsForTask(taskId);
    res.status(200).json(comments);
});

//TODO: error handler

app.listen(PORT, () => {
    console.log(`Listening on port ${PORT}`);
});

