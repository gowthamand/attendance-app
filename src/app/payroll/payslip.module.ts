import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { RouterModule, Routes } from '@angular/router';
import { PayslipComponent } from './payslip.component';

const routes: Routes = [{ path: '', component: PayslipComponent }];

@NgModule({
  declarations: [PayslipComponent],
  imports: [CommonModule, MatButtonModule, MatCardModule, MatDividerModule, MatIconModule, MatTableModule, RouterModule.forChild(routes)]
})
export class PayslipModule {}
