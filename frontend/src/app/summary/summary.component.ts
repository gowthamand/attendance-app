import { Component, OnInit } from '@angular/core';
import { AttendanceApiService } from '../attendance-api.service';
import { AttendanceSummary } from '../models';

@Component({
  selector: 'app-summary',
  templateUrl: './summary.component.html',
  styleUrl: '../shared/crud-page.css'
})
export class SummaryComponent implements OnInit {
  selectedDate = new Date().toISOString().slice(0, 10);
  summary: AttendanceSummary | null = null;
  loading = false;
  error = '';

  constructor(private readonly api: AttendanceApiService) {}

  ngOnInit(): void {
    this.loadSummary();
  }

  loadSummary(): void {
    this.loading = true;
    this.error = '';
    this.api.getSummary(this.selectedDate).subscribe({
      next: summary => {
        this.summary = summary;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = 'Unable to load attendance summary.';
      }
    });
  }
}
