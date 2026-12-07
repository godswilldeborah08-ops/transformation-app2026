import React, { useMemo, useState } from 'react';
import { Check, Plus, Trash2, Wallet } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ActionButton,
  EmptyState,
  Modal,
  ProgressBar,
  PrototypeNotice,
  SectionHeader,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { FinancialTransaction } from '../../types/transformation';

const fieldCls =
  'w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-sm text-[#263229] dark:text-[#F5F7F2] focus:outline-none focus:border-[#398B18] dark:focus:border-[#70B92C]';

export function FinancialTrackerView() {
  const { state, setState, notify } = useApp();
  const [txFilter, setTxFilter] = useState<'All' | 'Income' | 'Expense'>('All');
  const [txModalOpen, setTxModalOpen] = useState(false);

  const [type, setType] = useState<'Income' | 'Expense'>('Expense');
  const [category, setCategory] = useState<FinancialTransaction['category']>('Groceries');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');

  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalError, setGoalError] = useState('');

  const cur = state.user.preferences.currencySymbol;

  const totals = useMemo(() => {
    const income = state.transactions.filter((t) => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
    const expenses = state.transactions.filter((t) => t.type === 'Expense').reduce((s, t) => s + t.amount, 0);
    const totalBudget = state.budgets.reduce((s, b) => s + b.limit, 0);
    const budgetUsedPct = totalBudget > 0 ? Math.round((expenses / totalBudget) * 100) : 0;
    const totalSaved = state.savingsGoals.reduce((s, g) => s + g.savedAmount, 0);
    const totalSavingsTarget = state.savingsGoals.reduce((s, g) => s + g.targetAmount, 0);
    return {
      income,
      expenses,
      balance: income - expenses,
      totalBudget,
      budgetUsedPct,
      totalSaved,
      totalSavingsTarget,
    };
  }, [state.transactions, state.budgets, state.savingsGoals]);

  const addTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!description.trim() || !num || num <= 0) return;
    const item: FinancialTransaction = {
      id: `tr-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      type,
      category,
      description: description.trim(),
      amount: num,
    };
    setState((prev) => ({ ...prev, transactions: [item, ...prev.transactions] }));
    setDescription('');
    setAmount('');
    setTxModalOpen(false);
    notify(`${type} entry recorded`);
  };

  const contributeSavings = (id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      savingsGoals: prev.savingsGoals.map((g) =>
        g.id === id ? { ...g, savedAmount: Math.min(g.targetAmount, g.savedAmount + delta) } : g
      ),
    }));
    notify(`Added ${cur}${delta} toward savings goal`);
  };

  const addSavingsGoal = (e: React.FormEvent) => {
    e.preventDefault();
    setGoalError('');
    const target = Number(goalTarget);
    if (!goalTitle.trim() || !Number.isFinite(target) || target <= 0) {
      setGoalError('Enter a goal title and a positive target amount.');
      return;
    }
    setState((prev) => ({
      ...prev,
      savingsGoals: [
        ...prev.savingsGoals,
        {
          id: `sg-${Date.now()}`,
          title: goalTitle.trim(),
          targetAmount: target,
          savedAmount: 0,
          targetDate: '2027-08-01',
        },
      ],
    }));
    setGoalTitle('');
    setGoalTarget('');
    notify('Savings goal created');
  };

  const toggleBillPaid = (id: string) => {
    setState((prev) => ({
      ...prev,
      bills: prev.bills.map((b) => (b.id === id ? { ...b, paid: !b.paid } : b)),
    }));
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Financial Wellbeing"
        subtitle="Track income, expenses, monthly category budgets, savings goals, and upcoming bill reminders."
        action={
          <ActionButton size="sm" onClick={() => setTxModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Record Transaction
          </ActionButton>
        }
      />

      <PrototypeNotice>
        Personal budgeting and record-keeping interface only — Transformation is not a bank, payment processor, or financial advisory service.
      </PrototypeNotice>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <SurfaceCard padding="p-4">
          <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">Monthly Income</div>
          <div className="text-2xl font-semibold text-[#174B24] dark:text-[#F5F7F2] font-mono-num mt-1">
            {cur}{totals.income.toLocaleString()}
          </div>
        </SurfaceCard>
        <SurfaceCard padding="p-4">
          <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">Monthly Expenses</div>
          <div className="text-2xl font-semibold text-[#174B24] dark:text-[#F5F7F2] font-mono-num mt-1">
            {cur}{totals.expenses.toLocaleString()}
          </div>
        </SurfaceCard>
        <SurfaceCard padding="p-4" tone="sage">
          <div className="text-xs text-[#174B24]/80 dark:text-[#B5C1B5]">Available Balance</div>
          <div className="text-2xl font-semibold text-[#398B18] dark:text-[#A5D977] font-mono-num mt-1">
            {cur}{totals.balance.toLocaleString()}
          </div>
        </SurfaceCard>
        <SurfaceCard padding="p-4">
          <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">Budget Utilisation</div>
          <div className="text-2xl font-semibold text-[#174B24] dark:text-[#F5F7F2] font-mono-num mt-1">
            {totals.budgetUsedPct}%
          </div>
        </SurfaceCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-5">
          <SurfaceCard>
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Budget Manager & Spending Categories</h3>
            <div className="space-y-3.5">
              {state.budgets.map((b) => {
                const spent = state.transactions
                  .filter((t) => t.type === 'Expense' && t.category === b.category)
                  .reduce((s, t) => s + t.amount, 0);
                return (
                  <div key={b.category}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-[#174B24] dark:text-[#F5F7F2]">{b.category}</span>
                      <span className="font-mono-num text-[#263229]/75 dark:text-[#B5C1B5]">
                        {cur}{spent} / {cur}{b.limit}
                      </span>
                    </div>
                    <ProgressBar
                      value={spent}
                      max={b.limit}
                      color={spent > b.limit ? 'bg-red-600' : 'bg-[#398B18] dark:bg-[#70B92C]'}
                    />
                  </div>
                );
              })}
            </div>
          </SurfaceCard>

          <SurfaceCard>
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Bills & Payment Reminders</h3>
            {state.bills.length === 0 ? (
              <EmptyState
                icon={<Wallet className="w-5 h-5" />}
                title="No bills or payment reminders"
                description="Recurring bill due dates will appear here."
              />
            ) : (
              <div className="divide-y divide-[#263229]/10 dark:divide-[#354439]">
                {state.bills.map((bill) => (
                  <div key={bill.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-medium text-[#174B24] dark:text-[#F5F7F2]">{bill.title}</div>
                      <div className="text-xs text-[#263229]/60 dark:text-[#89988B] font-mono-num">
                        {cur}{bill.amount} · Due {bill.dueDate} · {bill.recurring}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBillPaid(bill.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer ${
                        bill.paid
                          ? 'bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#398B18] dark:text-[#A5D977]'
                          : 'bg-[#F7F2DF] dark:bg-[#19251C] text-[#174B24] dark:text-[#B5C1B5] border border-transparent dark:border-[#354439]'
                      }`}
                    >
                      {bill.paid && <Check className="w-3.5 h-3.5" />}
                      {bill.paid ? 'Paid' : 'Mark Paid'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SurfaceCard>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <SurfaceCard>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">Transaction History</h3>
              <div className="flex items-center gap-1 p-1 bg-[#EEF5E7] dark:bg-[#19251C] rounded-xl">
                {(['All', 'Income', 'Expense'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTxFilter(t)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                      txFilter === t
                        ? 'bg-white dark:bg-[#2B3A30] text-[#174B24] dark:text-[#F5F7F2]'
                        : 'text-[#263229]/70 dark:text-[#B5C1B5]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            {state.transactions.filter((t) => txFilter === 'All' || t.type === txFilter).length === 0 ? (
              <EmptyState
                icon={<Wallet className="w-5 h-5" />}
                title="No matching transactions"
                description="Record an income or expense entry or adjust the transaction filter."
                action={<ActionButton size="sm" onClick={() => setTxModalOpen(true)}>Record Transaction</ActionButton>}
              />
            ) : (
              <div className="divide-y divide-[#263229]/10 dark:divide-[#354439] max-h-80 overflow-y-auto">
                {state.transactions
                  .filter((t) => txFilter === 'All' || t.type === txFilter)
                  .map((tx) => (
                    <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#174B24] dark:text-[#F5F7F2] truncate">{tx.description}</div>
                        <div className="text-xs text-[#263229]/60 dark:text-[#89988B] font-mono-num">
                          {tx.date} · {tx.category}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-sm font-mono-num font-semibold ${
                            tx.type === 'Income'
                              ? 'text-[#398B18] dark:text-[#A5D977]'
                              : 'text-[#174B24] dark:text-[#F5F7F2]'
                          }`}
                        >
                          {tx.type === 'Income' ? '+' : '-'}{cur}{tx.amount.toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              transactions: prev.transactions.filter((i) => i.id !== tx.id),
                            }))
                          }
                          className="p-1.5 text-[#263229]/45 dark:text-[#89988B] hover:text-red-700 dark:hover:text-red-300 cursor-pointer"
                          aria-label="Delete transaction"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </SurfaceCard>

          <SurfaceCard>
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Savings & Financial Goals</h3>
            {state.savingsGoals.length === 0 ? (
              <div className="mb-4">
                <EmptyState
                  icon={<Wallet className="w-5 h-5" />}
                  title="No savings goals yet"
                  description="Add a financial target below to start tracking progress."
                />
              </div>
            ) : (
              <div className="space-y-4 mb-4">
                {state.savingsGoals.map((sg) => (
                  <div key={sg.id} className="rounded-xl bg-[#FFFBEA] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] p-3.5">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">{sg.title}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono-num text-[#398B18] dark:text-[#A5D977] font-semibold">
                          {cur}{sg.savedAmount} / {cur}{sg.targetAmount}
                        </span>
                        <button
                          type="button"
                          aria-label={`Delete savings goal ${sg.title}`}
                          onClick={() => {
                            setState((prev) => ({
                              ...prev,
                              savingsGoals: prev.savingsGoals.filter((item) => item.id !== sg.id),
                            }));
                            notify('Savings goal removed');
                          }}
                          className="p-1 text-[#263229]/45 dark:text-[#89988B] hover:text-red-700 dark:hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <ProgressBar value={sg.savedAmount} max={sg.targetAmount} />
                    <div className="mt-2.5 flex items-center justify-between">
                      <span className="text-[11px] text-[#263229]/60 dark:text-[#89988B]">Target: {sg.targetDate}</span>
                      <ActionButton size="sm" variant="secondary" onClick={() => contributeSavings(sg.id, 100)}>
                        + {cur}100 Progress
                      </ActionButton>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={addSavingsGoal} className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="New savings goal title..."
                  aria-label="Savings goal title"
                  className="flex-1 min-w-[160px] px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-xs"
                />
                <input
                  type="number"
                  min="1"
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(e.target.value)}
                  placeholder="Target amount"
                  aria-label="Savings goal target amount"
                  className="w-32 px-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-xs font-mono-num"
                />
                <ActionButton type="submit" size="sm">
                  <Wallet className="w-3.5 h-3.5" />
                  Add Goal
                </ActionButton>
              </div>
              {goalError && (
                <p role="alert" className="text-[11px] text-red-700 dark:text-red-300">
                  {goalError}
                </p>
              )}
            </form>
          </SurfaceCard>
        </div>
      </div>

      <Modal open={txModalOpen} onClose={() => setTxModalOpen(false)} title="Record Transaction">
        <form onSubmit={addTransaction} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {(['Expense', 'Income'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setType(t);
                  setCategory(t === 'Income' ? 'Salary & Stipend' : 'Groceries');
                }}
                className={`py-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  type === t
                    ? 'bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14] border-[#398B18] dark:border-[#70B92C]'
                    : 'bg-white dark:bg-[#223027] text-[#174B24] dark:text-[#B5C1B5] border-[#263229]/15 dark:border-[#354439]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div>
            <label htmlFor="tx-desc" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Description</label>
            <input
              id="tx-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Weekly Market Groceries"
              className={fieldCls}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="tx-amount" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Amount ({cur})</label>
              <input
                id="tx-amount"
                type="number"
                min="1"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={`${fieldCls} font-mono-num`}
                required
              />
            </div>
            <div>
              <label htmlFor="tx-category" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Category</label>
              <select
                id="tx-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as FinancialTransaction['category'])}
                className={fieldCls}
              >
                {[
                  'Salary & Stipend',
                  'Freelance',
                  'Housing',
                  'Groceries',
                  'Transport',
                  'Education',
                  'Giving',
                  'Utilities',
                  'Other',
                ].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <ActionButton type="submit" className="w-full">Save Entry</ActionButton>
        </form>
      </Modal>
    </div>
  );
}
