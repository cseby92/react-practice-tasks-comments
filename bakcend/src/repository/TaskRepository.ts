import {CommentPostBody, TaskPatchBody, TaskPostBody} from "../app";

export type Task = {
    id: number;
    title: string;
    completed: boolean;
    createdAt: Date;
};

export type Comment = {
    id: number;
    taskId: number;
    author: string;
    content: string;
    createdAt: Date;
};

const defaultComments = [
    {
        id: 1,
        taskId: 1,
        author: 'Alice',
        content: 'This is the first comment for task 1',
        createdAt: new Date()
    },
    {
        id: 2,
        taskId: 1,
        author: 'Bob',
        content: 'Another comment for task 1',
        createdAt: new Date()
    },
    {
        id: 3,
        taskId: 2,
        author: 'Charlie',
        content: 'Comment for task 2',
        createdAt: new Date()
    },
    {
        id: 4,
        taskId: 3,
        author: 'Dave',
        content: 'First comment for task 3',
        createdAt: new Date()
    },
    {
        id: 5,
        taskId: 3,
        author: 'Eve',
        content: 'Second comment for task 3',
        createdAt: new Date()
    },
];

const defaultTasks = [
    {
        id: 1,
        title: 'dummy task 1',
        completed: false,
        createdAt: new Date()
    },
    {
        id: 2,
        title: 'dummy task 2',
        completed: true,
        createdAt: new Date()
    },
    {
        id: 3,
        title: 'dummy task 3',
        completed: false,
        createdAt: new Date()
    },
    {
        id: 4,
        title: 'dummy task 4',
        completed: true,
        createdAt: new Date()
    },
];

let MAX_TASK_ID = 4;
let MAX_COMMENT_ID = 5;

export class TaskNotFoundError extends Error {
}

class TaskRepository {
    private tasks = new Map<number, Task>();
    private comments = new Map<number, Array<Comment>>();

    constructor() {
        defaultTasks.forEach((task: Task) => {
            this.tasks.set(task.id, task);
        });
        defaultComments.forEach((comment: Comment) => {
            const storedComments = this.comments.get(comment.taskId);
            if(!storedComments) {
                this.comments.set(comment.taskId, [comment]);
            } else {
                this.comments.set(comment.taskId, [...storedComments, comment]);
            }
        });
        this.comments.set(4, []);
    }

    public getAllTasks(): Promise<Task[]> {
        return Promise.resolve(Array.from(this.tasks.values()));
    }

    async addTask(task: TaskPostBody): Promise<Task> {
        const taskId = ++MAX_TASK_ID;
        const newTask = {...task, id: taskId, createdAt: new Date(), completed: false};
        this.tasks.set(taskId, newTask);
        this.comments.set(taskId, []);
        return Promise.resolve(newTask);
    }

    async updateTask(task: TaskPatchBody, id: number): Promise<Task> {
        const foundTask = this.tasks.get(id);
        if (!foundTask) {
            throw new TaskNotFoundError('Task not found');
        }
        const updatedTask = { ...foundTask, ...task};
        this.tasks.set(id, updatedTask);
        return Promise.resolve(updatedTask);
    }

    async deleteTaskWithComments(id: number) {
        const foundTask = this.tasks.get(id);
        if (!foundTask) {
            throw new TaskNotFoundError('Task not found');
        }
        this.comments.delete(id);
    }

    async addComment(taskId: number, comment: CommentPostBody): Promise<Comment> {
        const foundTask = this.tasks.get(taskId);
        if (!foundTask) {
            throw new TaskNotFoundError('Task not found');
        }
        const storedComments = this.comments.get(taskId)!;
        const newComment = { ...comment, taskId, id: ++MAX_COMMENT_ID, createdAt: new Date() };
        this.comments.set(taskId, [...storedComments, newComment]);
        return Promise.resolve(newComment);
    }

    async getCommentsForTask(taskId: number):Promise<Array<Comment>>  {
        const comments = this.comments.get(taskId);
        if (!comments) {
            throw new TaskNotFoundError('Task not found');
        }
        console.log(comments)
        return Promise.resolve(comments);
    }
}

export default new TaskRepository();