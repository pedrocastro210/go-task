import { Component, inject } from '@angular/core';
import { TaskService } from '../../../../core/services/task.service';
import {
  CdkDragDrop,
  CdkDrag,
  CdkDropList,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop'
import { AsyncPipe, JsonPipe } from '@angular/common';
import { TaskStatusEnum } from '../../../../domain/tasks/enums/task-status.enum';
import { TaskCardComponent } from '../task-card/task-card.component';
import { ITask } from '../../../../domain/tasks/interfaces/task.interface';
import { TaskStatus } from '../../../../domain/tasks/types/task-status';

@Component({
  selector: 'app-task-list-section',
  imports: [TaskCardComponent, CdkDropList, CdkDrag, AsyncPipe],
  templateUrl: './task-list-section.component.html',
  styleUrl: './task-list-section.component.css'
})
export class TaskListSectionComponent {
  readonly _taskService = inject(TaskService);

  onCardDrop(event: CdkDragDrop<ITask[]>) {
    const taskId = event.item.data.id;
    const taskCurrentStatus = this.getStatusFromDropListId(event.previousContainer.id);
    const taskNextStatus = this.getStatusFromDropListId(event.container.id);

    if (event.previousContainer === event.container) {
      this._taskService.reorderTaskList(taskCurrentStatus, event.previousIndex, event.currentIndex);
      return;
    }

    this._taskService.updateTaskStatus(taskId, taskCurrentStatus, taskNextStatus);
  }

  private getStatusFromDropListId(dropListId: string): TaskStatus {
    switch (dropListId) {
      case 'to-do-column':
        return TaskStatusEnum.TODO;
      case 'doing-column':
        return TaskStatusEnum.DOING;
      case 'done-column':
        return TaskStatusEnum.DONE;
      default:
        throw Error('Coluna não identificada.');
    }
  }

}
