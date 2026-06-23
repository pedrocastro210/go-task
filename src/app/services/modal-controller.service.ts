import { inject, Injectable } from "@angular/core";
import { Dialog } from "@angular/cdk/dialog";
import { TaskFormModalComponent } from "../components/task-form-modal/task-form-modal.component";
import { TaskCommentsModalComponent } from "../components/task-comments-modal/task-comments-modal.component";
import { ITaskFormControls } from "../interfaces/task-form-controls.interface";
import { ITask } from "../interfaces/task.interface";

@Injectable({
    providedIn: 'root'
})
export class ModalControllerService {
    private readonly modalSizeOptions = {
        width: '95%',
        maxWidth: '620px',
    };

    private readonly _dialog = inject(Dialog);

    openNewTaskFormModal() {
        return this._dialog.open<ITaskFormControls>(TaskFormModalComponent, {
            ...this.modalSizeOptions,
            data: {
                mode: 'create',
                formValue: {
                    name: '',
                    description: ''
                }
            }
        });
    }

    openEditTaskModal(formValue: ITaskFormControls) {
        return this._dialog.open<ITaskFormControls>(TaskFormModalComponent, {
            ...this.modalSizeOptions,
            data: { 
                mode: 'edit',
                formValue
            }
        })
    }

    openTaskCommentsModal(task: ITask) {
        return this._dialog.open(TaskCommentsModalComponent, {
            ...this.modalSizeOptions,
            data: task,
        })
    }
}