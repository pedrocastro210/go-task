import { Injectable } from "@angular/core";
import { BehaviorSubject, map, tap } from "rxjs";
import { TaskStatusEnum } from "../../domain/tasks/enums/task-status.enum";
import { generateUniqueIdWithTimestamp } from "../../shared/utils/generate-unique-id-with-timestamp";
import { ITaskFormControls } from "../interfaces/task-form-controls.interface";
import { IComment } from "../../domain/tasks/interfaces/comment.interface";
import { ITask } from "../../domain/tasks/interfaces/task.interface";
import { TaskStatus } from "../../domain/tasks/types/task-status";

@Injectable({
    providedIn: "root"
})
export class TaskService {
    private todoTasks$ = new BehaviorSubject<ITask[]>(
        this.loadTasksFromLocalStorage(TaskStatusEnum.TODO)
    );
    readonly todoTasks = this.todoTasks$.asObservable().pipe(
        map((tasks) => structuredClone(tasks)),
        tap((task) => this.saveTasksOnLocalStorage(TaskStatusEnum.TODO, task)),
    );

    private doingTasks$ = new BehaviorSubject<ITask[]>(
        this.loadTasksFromLocalStorage(TaskStatusEnum.DOING)
    );
    readonly doingTasks = this.doingTasks$.asObservable().pipe(
        map((tasks) => structuredClone(tasks)),
        tap((task) => this.saveTasksOnLocalStorage(TaskStatusEnum.DOING, task)),
    );

    private doneTasks$ = new BehaviorSubject<ITask[]>(
        this.loadTasksFromLocalStorage(TaskStatusEnum.DONE)
    );
    readonly doneTasks = this.doneTasks$.asObservable().pipe(
        map((tasks) => structuredClone(tasks)),
        tap((task) => this.saveTasksOnLocalStorage(TaskStatusEnum.DONE, task)),
    );

    addTask(taskInfos: ITaskFormControls) {
        const newTask: ITask = {
            ...taskInfos,
            status: TaskStatusEnum.TODO,
            id: generateUniqueIdWithTimestamp(),
            comments: [],
        };
        const currentList = this.todoTasks$.value;
    
        this.todoTasks$.next([...currentList, newTask]);
    };

    updateTaskStatus(taskId: string, taskCurrentStatus: TaskStatus, taskNextStatus: TaskStatus) {
        const currentTaskList = this.getTaskListByStatus(taskCurrentStatus);
        const nextTasList = this.getTaskListByStatus(taskNextStatus);
        const currentTaskIndex = currentTaskList.value.findIndex(
            (task) => task.id === taskId
        );

        if (currentTaskIndex === -1) {
            return;
        }

        const taskToMove = currentTaskList.value[currentTaskIndex];
        const movedTask: ITask = {
            ...taskToMove,
            status: taskNextStatus,
            comments: [...taskToMove.comments],
        };

        const updatedCurrentList = currentTaskList.value.filter(
            (task) => task.id !== taskId
        );

        currentTaskList.next(updatedCurrentList);
        nextTasList.next([...nextTasList.value, movedTask]);
    };

    updateTaskNameAndDescription(taskId: string, taskCurrentStatus: TaskStatus, newTaskName: string, newTaskDescription: string) {
        const currentTaskList = this.getTaskListByStatus(taskCurrentStatus);
        const currentTaskIndex = currentTaskList.value.findIndex(
            (task) => task.id === taskId,
        );

        if(currentTaskIndex > -1) {
            const updateTaskList = [...currentTaskList.value]

            updateTaskList[currentTaskIndex] = {
                ...updateTaskList[currentTaskIndex],
                name: newTaskName,
                description: newTaskDescription,
            };

            currentTaskList.next(updateTaskList);
        };
    };

    updateTaskComments(taskId: string, taskCurrentStatus: TaskStatus, newTaskComments: IComment[]) {
        const currentTaskList = this.getTaskListByStatus(taskCurrentStatus);
        const currentTaskIndex = currentTaskList.value.findIndex(
            (task) => task.id === taskId,
        );

        if(currentTaskIndex > -1) {
            const updateTaskList = [...currentTaskList.value];

            updateTaskList[currentTaskIndex] = {
                ...updateTaskList[currentTaskIndex],
                comments: [... newTaskComments],
            };

            currentTaskList.next(updateTaskList);
        };
    };

    deleteTask(taskId: string, taskCurrentStatus: TaskStatus) {
        const currentTaskList = this.getTaskListByStatus(taskCurrentStatus);
        const newTaskList = currentTaskList.value.filter(
            (task) => task.id !== taskId,
        );

        currentTaskList.next(newTaskList);
    };

    reorderTaskList(taskStatus: TaskStatus, previousIndex: number, currentIndex: number) {
        const currentTaskList = this.getTaskListByStatus(taskStatus);
        const taskList = [...currentTaskList.value];
        const [movedTask] = taskList.splice(previousIndex, 1);

        if (!movedTask) {
            return;
        }

        taskList.splice(currentIndex, 0, movedTask);
        currentTaskList.next(taskList);
    };

    private loadTasksFromLocalStorage(key: string) {
        try {
            const storedTasks = localStorage.getItem(key);
            return storedTasks ? JSON.parse(storedTasks) : [];
        } catch (error) {
            console.error("Erro ao carregar tarefas do LocalStorage", error);
        };
    };

    private saveTasksOnLocalStorage(key:string, tasks: ITask[]) {
        try {
            localStorage.setItem(key, JSON.stringify(tasks));
        } catch (error) {
            console.error("Erro ao salvar tarefas no LocalStorage", error);
        };
    };

    private getTaskListByStatus(taskStatus: TaskStatus) {
        const taskListObj = {
            [TaskStatusEnum.TODO]: this.todoTasks$,
            [TaskStatusEnum.DOING]: this.doingTasks$,
            [TaskStatusEnum.DONE]: this.doneTasks$,
        };

        return taskListObj[taskStatus];
    };
}