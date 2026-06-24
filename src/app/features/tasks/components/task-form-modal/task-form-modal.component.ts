import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { ITaskFormModalData } from '../../../../core/interfaces/task-form-modal-data.inteface';
import { ITaskFormControls } from '../../../../core/interfaces/task-form-controls.interface';
@Component({
  selector: 'app-task-form-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './task-form-modal.component.html',
  styleUrl: './task-form-modal.component.css'
})
export class TaskFormModalComponent {
  readonly _data: ITaskFormModalData = inject(DIALOG_DATA);
  readonly _dialogRef = inject(DialogRef )

  taskForm: FormGroup = new FormGroup({
    name: new FormControl(this._data.formValue.name, [Validators.required, Validators.minLength(10)]),
    description: new FormControl(this._data.formValue.description, [Validators.required, Validators.minLength(10)])
  })

  onFormSubmit() {
    if (this.taskForm.invalid) {
      return;
    }

    this.closeModal(this.taskForm.value);
  }

  closeModal(formValues: ITaskFormControls | undefined = undefined) {
    this._dialogRef.close(formValues)
  }

}
