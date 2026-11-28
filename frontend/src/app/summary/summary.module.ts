import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { RouterModule, Routes } from '@angular/router';
import { SummaryComponent } from './summary.component';

const routes: Routes = [{ path: '', component: SummaryComponent }];

@NgModule({
  declarations: [SummaryComponent],
  imports: [CommonModule, FormsModule, MatCardModule, MatFormFieldModule, MatInputModule, RouterModule.forChild(routes)]
})
export class SummaryModule {}
