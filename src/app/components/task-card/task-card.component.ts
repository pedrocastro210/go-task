import { Component, inject, Input } from '@angular/core';
import { ModalControllerService } from '../../services/modal-controller.service';
import { ITask } from '../../interfaces/task.interface';
import { TaskService } from '../../services/task.service';
import { TaskStatus } from '../../types/task-status';
import { SlicePipe } from '@angular/common';

@Component({
  selector: 'app-task-card',
  imports: [SlicePipe],
  templateUrl: './task-card.component.html',
  styleUrl: './task-card.component.css',
})
export class TaskCardComponent {
  @Input({ required: true }) task!: ITask;

  private readonly _taskService = inject(TaskService);
  private readonly _modalControllerService = inject(ModalControllerService);

  openEditTaskModal(task: ITask) {
    const dialogRef = this._modalControllerService.openEditTaskModal({
      name: task.name, 
      description: task.description,
    });

    dialogRef.closed.subscribe((taskForm) => {
      if(taskForm) {
        this._taskService.updateTaskNameAndDescription(
          this.task.id,
          this.task.status,
          taskForm.name,
          taskForm.description,
        );
      };
    });
  };

  openTaskCommentsModal() {
    this._modalControllerService.openTaskCommentsModal(structuredClone(this.task));
  };

  deleteTask() {
    this._taskService.deleteTask(this.task.id, this.task.status);
  };
}
