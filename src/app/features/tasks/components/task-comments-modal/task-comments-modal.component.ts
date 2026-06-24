import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { TaskService } from '../../../../core/services/task.service';
import { generateUniqueIdWithTimestamp } from '../../../../shared/utils/generate-unique-id-with-timestamp';
import { ITask } from '../../../../domain/tasks/interfaces/task.interface';
import { IComment } from '../../../../domain/tasks/interfaces/comment.interface';


@Component({
  selector: 'app-task-comments-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './task-comments-modal.component.html',
  styleUrl: './task-comments-modal.component.css'
})
export class TaskCommentsModalComponent {
  taskCommentsChange = false;
  commentControl = new FormControl('', [Validators.required]);

  @ViewChild('commentInput') commentInputRef!: ElementRef<HTMLInputElement>;

  readonly _task: ITask = inject(DIALOG_DATA);
  readonly _dialogRef: DialogRef<boolean> = inject(DialogRef);
  private readonly _taskService = inject(TaskService);

  onAddComment() {
    const newComment: IComment = {
      id: generateUniqueIdWithTimestamp(),
      description: this.commentControl.value ? this.commentControl.value : '',
    };

    const updatedComments = [newComment, ...this._task.comments];
    this._task.comments = updatedComments;
    this._taskService.updateTaskComments(this._task.id, this._task.status, updatedComments);

    this.commentControl.reset();
    this.taskCommentsChange = true;
    this.commentInputRef.nativeElement.focus();
  };

  onRemoveComment(commentId: string) {
    const updatedComments = this._task.comments.filter(comment => comment.id !== commentId);
    this._task.comments = updatedComments;
    this._taskService.updateTaskComments(this._task.id, this._task.status, updatedComments);

    this.taskCommentsChange = true;
  };

  onCloseModal() {
    this._dialogRef.close(this.taskCommentsChange);
  };
}
