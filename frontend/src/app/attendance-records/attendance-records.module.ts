import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { RouterModule, Routes } from '@angular/router';
import { AttendanceRecordsComponent } from './attendance-records.component';

const routes: Routes = [{ path: '', component: AttendanceRecordsComponent }];

@NgModule({
  declarations: [AttendanceRecordsComponent],
  imports: [CommonModule, FormsModule, MatButtonModule, MatCardModule, MatDividerModule, MatFormFieldModule, MatInputModule, MatProgressSpinnerModule, MatTableModule, RouterModule.forChild(routes)]
})
export class AttendanceRecordsModule {}
