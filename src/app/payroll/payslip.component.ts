import { Component } from '@angular/core';

interface PayslipRecord {
  id: number;
  employee: string;
  period: string;
  generatedOn: string;
  grossPay: number;
  deductions: number;
  netPay: number;
  status: 'paid' | 'pending';
}

@Component({
  selector: 'app-payslip',
  templateUrl: './payslip.component.html',
  styleUrls: ['../shared/crud-page.css', './payslip.component.css']
})
export class PayslipComponent {
  readonly displayedColumns = ['employee', 'period', 'generatedOn', 'grossPay', 'deductions', 'netPay', 'status'];

  readonly payslips: PayslipRecord[] = [
    { id: 1, employee: 'Aarav Sharma', period: 'November 2026', generatedOn: '2026-11-29', grossPay: 82000, deductions: 7200, netPay: 74800, status: 'paid' },
    { id: 2, employee: 'Maya Iyer', period: 'November 2026', generatedOn: '2026-11-29', grossPay: 91000, deductions: 8500, netPay: 82500, status: 'paid' },
    { id: 3, employee: 'Rohan Mehta', period: 'November 2026', generatedOn: '2026-11-29', grossPay: 76000, deductions: 6400, netPay: 69600, status: 'pending' }
  ];

  get totalGrossPay(): number {
    return this.payslips.reduce((total, payslip) => total + payslip.grossPay, 0);
  }

  get totalDeductions(): number {
    return this.payslips.reduce((total, payslip) => total + payslip.deductions, 0);
  }

  get totalNetPay(): number {
    return this.payslips.reduce((total, payslip) => total + payslip.netPay, 0);
  }

  get paidCount(): number {
    return this.payslips.filter(payslip => payslip.status === 'paid').length;
  }
}
