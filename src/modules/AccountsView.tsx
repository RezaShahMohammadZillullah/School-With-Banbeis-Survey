import React, { useMemo, useState } from 'react';
import { Plus, Printer, RotateCcw } from 'lucide-react';
import type { FeeInvoice, FeePayment, Lang, SchoolState } from '../types/school';
import { formatBdt, todayIso, uid } from '../utils/schoolUtils';
import { inputCls, Panel, primaryBtnCls, PrintModal, SectionHeader, secondaryBtnCls } from '../components/ui';

const EXPENSE_CATEGORIES = [
  'Faculty & Staff Salaries',
  'Campus Rent',
  'Electricity & Internet',
  'Printing & Exam Materials',
  'Lab & Library Supplies',
  'Maintenance & Repairs',
  'Events & ECA',
  'Other Expense',
];

const INCOME_CATEGORIES = [
  'Admission Form Sales',
  'Donations & Grants',
  'Book & Uniform Sales',
  'Event Sponsorship',
  'Hall / Space Rental',
  'Other Income',
];

export const AccountsView: React.FC<{
  state: SchoolState;
  lang: Lang;
  readOnly: boolean;
  onUpdate: (fn: (prev: SchoolState) => SchoolState) => void;
}> = ({ state, lang, readOnly, onUpdate }) => {
  const tx = (en: string, bn: string) => (lang === 'en' ? en : bn);
  const [tab, setTab] = useState<'fees' | 'ledger' | 'pnl'>('fees');
  const [payingInvoice, setPayingInvoice] = useState<FeeInvoice | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<FeePayment['method']>('Cash');
  const [payRef, setPayRef] = useState('');
  const [receipt, setReceipt] = useState<FeePayment | null>(null);
  const [notice, setNotice] = useState('');

  const [ledType, setLedType] = useState<'income' | 'expense'>('expense');
  const [ledCategory, setLedCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [ledAmount, setLedAmount] = useState('');
  const [ledDesc, setLedDesc] = useState('');

  const activeCategories = ledType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleLedTypeChange = (nextType: 'income' | 'expense') => {
    setLedType(nextType);
    setLedCategory(nextType === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
  };

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2500);
  };

  const totals = useMemo(() => {
    const feeCollected = state.payments.reduce((s, p) => s + (p.type === 'payment' ? p.amountBdt : -p.amountBdt), 0);
    const dues = state.invoices
      .filter((i) => i.status === 'unpaid' || i.status === 'partial')
      .reduce((s, i) => s + Math.max(0, i.amountBdt - i.discountBdt - i.paidBdt), 0);
    const otherIncome = state.ledger
      .filter((l) => l.type === 'income')
      .reduce((s, l) => s + (l.isReversal ? -l.amountBdt : l.amountBdt), 0);
    const expenses = state.ledger
      .filter((l) => l.type === 'expense')
      .reduce((s, l) => s + (l.isReversal ? -l.amountBdt : l.amountBdt), 0);
    return {
      feeCollected,
      dues,
      otherIncome,
      totalIncome: feeCollected + otherIncome,
      expenses,
      netProfit: feeCollected + otherIncome - expenses,
    };
  }, [state.payments, state.invoices, state.ledger]);

  const generateMonthlyBulk = () => {
    if (readOnly) return;
    const period = '2027-01';
    onUpdate((prev) => {
      const existingSet = new Set(prev.invoices.filter((i) => i.period === period && i.category === 'tuition').map((i) => i.studentId));
      const newInvoices: FeeInvoice[] = [];
      for (const st of prev.students.filter((s) => s.status === 'active')) {
        if (existingSet.has(st.id)) continue;
        newInvoices.push({
          id: uid('inv'),
          invoiceNo: `INV-2027-${Math.floor(1000 + Math.random() * 8999)}`,
          studentId: st.id,
          title: 'Monthly Tuition — Jan 2027',
          period,
          dueDate: '2027-01-10',
          amountBdt: st.monthlyFeeBdt,
          discountBdt: 0,
          paidBdt: 0,
          status: 'unpaid',
          category: 'tuition',
        });
      }
      flash(
        newInvoices.length > 0
          ? `${newInvoices.length} January 2027 tuition invoices generated.`
          : 'January 2027 invoices already exist for all students.'
      );
      return { ...prev, invoices: [...newInvoices, ...prev.invoices] };
    });
  };

  const recordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingInvoice || readOnly) return;
    const amt = Math.round(Number(payAmount));
    const remaining = Math.max(0, payingInvoice.amountBdt - payingInvoice.discountBdt - payingInvoice.paidBdt);
    if (!amt || amt <= 0 || amt > remaining) return;

    const payment: FeePayment = {
      id: uid('pay'),
      receiptNo: `RCP-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      invoiceId: payingInvoice.id,
      studentId: payingInvoice.studentId,
      amountBdt: amt,
      method: payMethod,
      referenceNo: payRef.trim() || undefined,
      date: todayIso(),
      type: 'payment',
    };

    onUpdate((prev) => {
      const nextPaid = payingInvoice.paidBdt + amt;
      const net = payingInvoice.amountBdt - payingInvoice.discountBdt;
      const nextStatus: FeeInvoice['status'] = nextPaid >= net ? 'paid' : 'partial';
      return {
        ...prev,
        payments: [payment, ...prev.payments],
        invoices: prev.invoices.map((i) =>
          i.id === payingInvoice.id ? { ...i, paidBdt: nextPaid, status: nextStatus } : i
        ),
      };
    });
    setPayingInvoice(null);
    setPayAmount('');
    setPayRef('');
    setReceipt(payment);
    flash(`Payment recorded. Receipt ${payment.receiptNo} issued.`);
  };

  const reversePayment = (p: FeePayment) => {
    if (readOnly || p.type === 'reversal') return;
    const alreadyReversed = state.payments.some((x) => x.reversesId === p.id);
    if (alreadyReversed) return;
    const rev: FeePayment = {
      id: uid('rev'),
      receiptNo: `REV-${p.receiptNo.slice(-4)}`,
      invoiceId: p.invoiceId,
      studentId: p.studentId,
      amountBdt: p.amountBdt,
      method: p.method,
      date: todayIso(),
      type: 'reversal',
      reversesId: p.id,
      note: 'Reversal correction entry',
    };
    onUpdate((prev) => {
      const inv = prev.invoices.find((i) => i.id === p.invoiceId);
      if (!inv) return prev;
      const nextPaid = Math.max(0, inv.paidBdt - p.amountBdt);
      const net = inv.amountBdt - inv.discountBdt;
      return {
        ...prev,
        payments: [rev, ...prev.payments],
        invoices: prev.invoices.map((i) =>
          i.id === inv.id
            ? { ...i, paidBdt: nextPaid, status: nextPaid === 0 ? 'unpaid' : nextPaid >= net ? 'paid' : 'partial' }
            : i
        ),
      };
    });
    flash('Payment reversed cleanly with audit trail.');
  };

  const addLedger = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.round(Number(ledAmount));
    if (readOnly || !amt || amt <= 0 || !ledDesc.trim()) return;
    onUpdate((prev) => ({
      ...prev,
      ledger: [
        {
          id: uid('led'),
          entryNo: `${ledType === 'income' ? 'INC' : 'EXP'}-${Math.floor(100 + Math.random() * 899)}`,
          type: ledType,
          category: ledCategory,
          amountBdt: amt,
          date: todayIso(),
          method: 'Cash',
          description: ledDesc.trim(),
        },
        ...prev.ledger,
      ],
    }));
    setLedAmount('');
    setLedDesc('');
    flash('Ledger entry recorded.');
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title={tx('Accounts, Student Fees & Profit/Loss', 'হিসাব, শিক্ষার্থী ফি ও লাভ-ক্ষতি')}
        subtitle={tx(
          'Bulk tuition billing, receipts, dues recovery, general income/expense ledger, and reversal-only corrections without double counting.',
          'এক ক্লিকে মাসিক বিল, রসিদ প্রিন্ট, বকেয়া আদায়, আয়-ব্যয় লেজার এবং রিভার্সাল ভিত্তিক নিখুঁত হিসাব।'
        )}
        actions={
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            {([
              ['fees', tx('Fees & Receipts', 'ফি ও রসিদ')],
              ['ledger', tx('Income & Expense', 'আয়-ব্যয় লেজার')],
              ['pnl', tx('Profit & Loss', 'লাভ-ক্ষতি')],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  tab === key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        }
      />

      {notice && (
        <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-900">
          {notice}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Panel className="p-4">
          <div className="text-xs text-slate-500">Fee Collected</div>
          <div className="mt-1 text-xl font-bold font-mono text-emerald-700">{formatBdt(totals.feeCollected)}</div>
        </Panel>
        <Panel className="p-4">
          <div className="text-xs text-slate-500">Outstanding Dues</div>
          <div className="mt-1 text-xl font-bold font-mono text-amber-700">{formatBdt(totals.dues)}</div>
        </Panel>
        <Panel className="p-4">
          <div className="text-xs text-slate-500">Total Expenses</div>
          <div className="mt-1 text-xl font-bold font-mono text-rose-700">{formatBdt(totals.expenses)}</div>
        </Panel>
        <Panel className="p-4">
          <div className="text-xs text-slate-500">Net Cash Balance</div>
          <div className={`mt-1 text-xl font-bold font-mono ${totals.netProfit >= 0 ? 'text-slate-900' : 'text-rose-700'}`}>
            {formatBdt(totals.netProfit)}
          </div>
        </Panel>
      </div>

      {tab === 'fees' && (
        <div className="space-y-6">
          {!readOnly && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-slate-500">Student fee payments are stored separately and never double-counted in the general ledger.</div>
              <button type="button" onClick={generateMonthlyBulk} className={primaryBtnCls}>
                <Plus className="h-4 w-4" />
                Generate Jan 2027 Bills
              </button>
            </div>
          )}

          {payingInvoice && !readOnly && (
            <Panel className="p-5 border-[var(--brand)] bg-[var(--brand-soft)]">
              <form onSubmit={recordPayment} className="grid gap-3 sm:grid-cols-5 items-end">
                <div className="sm:col-span-5 text-sm font-semibold text-slate-900">
                  Collecting for {payingInvoice.invoiceNo} — Due {formatBdt(payingInvoice.amountBdt - payingInvoice.discountBdt - payingInvoice.paidBdt)}
                </div>
                <label className="text-xs text-slate-700">
                  Amount (BDT)
                  <input type="number" required className={`${inputCls} mt-1`} value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
                </label>
                <label className="text-xs text-slate-700">
                  Method
                  <select className={`${inputCls} mt-1`} value={payMethod} onChange={(e) => setPayMethod(e.target.value as FeePayment['method'])}>
                    <option>Cash</option><option>bKash</option><option>Nagad</option><option>Bank</option><option>Rocket</option>
                  </select>
                </label>
                <label className="text-xs text-slate-700">
                  Reference
                  <input className={`${inputCls} mt-1`} placeholder="Trx ID" value={payRef} onChange={(e) => setPayRef(e.target.value)} />
                </label>
                <button type="submit" className={primaryBtnCls}>Confirm Payment</button>
                <button type="button" onClick={() => setPayingInvoice(null)} className={secondaryBtnCls}>Cancel</button>
              </form>
            </Panel>
          )}

          <Panel className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Invoice</th>
                  <th className="px-4 py-3 text-left font-medium">Student</th>
                  <th className="px-4 py-3 text-left font-medium">Title</th>
                  <th className="px-4 py-3 text-right font-medium">Net</th>
                  <th className="px-4 py-3 text-right font-medium">Paid</th>
                  <th className="px-4 py-3 text-right font-medium">Due</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.invoices.map((inv) => {
                  const st = state.students.find((s) => s.id === inv.studentId);
                  const net = inv.amountBdt - inv.discountBdt;
                  const due = Math.max(0, net - inv.paidBdt);
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{inv.invoiceNo}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">{st?.name || 'Student'}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{inv.title}</td>
                      <td className="px-4 py-3 text-right font-mono text-xs">{formatBdt(net)}</td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-emerald-700">{formatBdt(inv.paidBdt)}</td>
                      <td className="px-4 py-3 text-right font-mono text-xs font-semibold">{formatBdt(due)}</td>
                      <td className="px-4 py-3 text-xs font-semibold capitalize text-slate-700">{inv.status}</td>
                      <td className="px-4 py-3 text-right">
                        {!readOnly && due > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setPayingInvoice(inv);
                              setPayAmount(String(due));
                            }}
                            className="text-xs font-semibold hover:underline cursor-pointer"
                            style={{ color: state.branding.brandColor }}
                          >
                            Collect
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Panel>

          <Panel className="overflow-x-auto">
            <div className="px-4 py-3 border-b border-slate-100 font-semibold text-sm text-slate-900">
              Payment Receipts & Reversal Audit
            </div>
            <table className="w-full text-sm">
              <tbody className="divide-y divide-slate-100">
                {state.payments.map((p) => {
                  const st = state.students.find((s) => s.id === p.studentId);
                  const isReversed = state.payments.some((x) => x.reversesId === p.id);
                  return (
                    <tr key={p.id}>
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-700">{p.receiptNo}</td>
                      <td className="px-4 py-2.5 text-slate-900 font-medium">{st?.name || 'Student'}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-500">{p.method} · {p.date} · {p.type}</td>
                      <td className={`px-4 py-2.5 text-right font-mono text-xs font-semibold ${p.type === 'reversal' ? 'text-rose-700' : 'text-emerald-700'}`}>
                        {p.type === 'reversal' ? '-' : ''}{formatBdt(p.amountBdt)}
                      </td>
                      <td className="px-4 py-2.5 text-right space-x-2 whitespace-nowrap">
                        <button type="button" onClick={() => setReceipt(p)} className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:underline cursor-pointer">
                          <Printer className="h-3.5 w-3.5" /> Receipt
                        </button>
                        {!readOnly && p.type === 'payment' && !isReversed && (
                          <button type="button" onClick={() => reversePayment(p)} className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:underline cursor-pointer">
                            <RotateCcw className="h-3.5 w-3.5" /> Reverse
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Panel>
        </div>
      )}

      {tab === 'ledger' && (
        <div className="space-y-6">
          {!readOnly && (
            <Panel className="p-5">
              <form onSubmit={addLedger} className="grid gap-3 sm:grid-cols-5 items-end">
                <label className="text-xs text-slate-600">
                  Entry Type
                  <select className={`${inputCls} mt-1`} value={ledType} onChange={(e) => handleLedTypeChange(e.target.value as 'income' | 'expense')}>
                    <option value="expense">Expense</option>
                    <option value="income">Other Income (Non-Fee)</option>
                  </select>
                </label>
                <label className="text-xs text-slate-600">
                  Category
                  <select className={`${inputCls} mt-1`} value={ledCategory} onChange={(e) => setLedCategory(e.target.value)}>
                    {activeCategories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </label>
                <label className="text-xs text-slate-600">
                  Amount (BDT)
                  <input type="number" required className={`${inputCls} mt-1`} value={ledAmount} onChange={(e) => setLedAmount(e.target.value)} />
                </label>
                <label className="text-xs text-slate-600">
                  Description
                  <input className={`${inputCls} mt-1`} required placeholder="Details..." value={ledDesc} onChange={(e) => setLedDesc(e.target.value)} />
                </label>
                <button type="submit" className={primaryBtnCls}>Record Entry</button>
              </form>
            </Panel>
          )}

          <Panel className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Entry</th>
                  <th className="px-4 py-3 text-left font-medium">Type</th>
                  <th className="px-4 py-3 text-left font-medium">Category</th>
                  <th className="px-4 py-3 text-left font-medium">Description</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.ledger.map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{l.entryNo}</td>
                    <td className="px-4 py-3 text-xs font-semibold capitalize text-slate-700">{l.type}</td>
                    <td className="px-4 py-3 text-slate-800">{l.category}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{l.description}</td>
                    <td className={`px-4 py-3 text-right font-mono text-xs font-semibold ${l.type === 'income' ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {l.type === 'expense' ? '-' : '+'}{formatBdt(l.amountBdt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        </div>
      )}

      {tab === 'pnl' && (
        <Panel className="p-6 max-w-2xl space-y-4">
          <h3 className="text-base font-bold text-slate-900">Statement of Income & Expenditure (Dec 2026)</h3>
          <div className="space-y-2 text-sm border-b border-slate-200 pb-4">
            <div className="flex justify-between"><span className="text-slate-600">Student Fee Collections (Receipts)</span><span className="font-mono font-semibold">{formatBdt(totals.feeCollected)}</span></div>
            <div className="flex justify-between"><span className="text-slate-600">Other Income (Admission Forms, Grants)</span><span className="font-mono font-semibold">{formatBdt(totals.otherIncome)}</span></div>
            <div className="flex justify-between pt-2 border-t border-slate-100 font-bold"><span>Total Cash Income</span><span className="font-mono text-emerald-700">{formatBdt(totals.totalIncome)}</span></div>
          </div>
          <div className="space-y-2 text-sm border-b border-slate-200 pb-4">
            <div className="flex justify-between"><span className="text-slate-600">Operating Expenses (Ledger)</span><span className="font-mono font-semibold text-rose-700">-{formatBdt(totals.expenses)}</span></div>
          </div>
          <div className="flex justify-between text-base font-bold">
            <span>Net Surplus / (Deficit)</span>
            <span className={`font-mono ${totals.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>{formatBdt(totals.netProfit)}</span>
          </div>
        </Panel>
      )}

      <PrintModal open={Boolean(receipt)} title={`Fee Receipt — ${receipt?.receiptNo || ''}`} branding={state.branding} onClose={() => setReceipt(null)}>
        {receipt && (
          <div className="space-y-4 text-sm">
            <div className="text-center font-bold text-base uppercase">Official Fee Payment Receipt</div>
            <div className="grid grid-cols-2 gap-3 border border-slate-200 rounded-lg p-4 text-xs">
              <div><span className="text-slate-500 block">Receipt No</span><strong className="font-mono">{receipt.receiptNo}</strong></div>
              <div><span className="text-slate-500 block">Date</span><strong className="font-mono">{receipt.date}</strong></div>
              <div><span className="text-slate-500 block">Student</span><strong>{state.students.find((s) => s.id === receipt.studentId)?.name}</strong></div>
              <div><span className="text-slate-500 block">Method</span><strong>{receipt.method} {receipt.referenceNo ? `(${receipt.referenceNo})` : ''}</strong></div>
              <div className="col-span-2 pt-2 border-t border-slate-200 flex justify-between text-sm">
                <span className="font-semibold">Amount Received</span>
                <strong className="font-mono text-base">{formatBdt(receipt.amountBdt)}</strong>
              </div>
            </div>
          </div>
        )}
      </PrintModal>
    </div>
  );
};
