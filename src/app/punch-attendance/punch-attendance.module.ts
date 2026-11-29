import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule, Routes } from '@angular/router';
import { PunchAttendanceComponent } from './punch-attendance.component';

const routes: Routes = [{ path: '', component: PunchAttendanceComponent }];

@NgModule({
  declarations: [PunchAttendanceComponent],
  imports: [CommonModule, MatButtonModule, MatCardModule, MatDividerModule, MatIconModule, RouterModule.forChild(routes)]
})
export class PunchAttendanceModule {}
