"use client";

import React, { useState, useEffect, useCallback, FormEvent } from "react";
import { toast } from "sonner";
import {
  Table, TableHeader, TableBody, TableHead, TableRow, TableCell,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Plus, Pencil, Trash2, Landmark, Banknote, TrendingUp, CreditCard, PlusCircle } from "lucide-react";
import { cn, money } from "@/lib/utils";
import { API_BASE } from "@/lib/api";
import { useAuthFetch } from "@/hooks/useAuthFetch";

/* ── Types ── */
interface Account {
  id: number;
  name: string;
  category: string;
  balance: number;
  total_contributions: number;
}

const CATEGORY_OPTIONS = ["Cash", "Investment", "Liability"] as const;

const MAX_ACCOUNTS = 10;

const CATEGORY_STYLE: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
  Cash: {
    bg: "bg-gain-soft dark:bg-action",
    text: "text-gain dark:text-lime",
    icon: <Banknote className="h-3 w-3" />,
  },
  Investment: {
    bg: "bg-lavender-soft dark:bg-lavender-strong",
    text: "text-lavender-strong dark:text-lavender-strong",
    icon: <TrendingUp className="h-3 w-3" />,
  },
  Liability: {
    bg: "bg-loss-soft dark:bg-loss",
    text: "text-loss dark:text-loss",
    icon: <CreditCard className="h-3 w-3" />,
  },
};

function fmt(n: number) {
  return money(n);
}

/* ══════════════════════════════════════════════════════════════════ */

export default function AccountLedger({ onReady }: { onReady?: () => void }) {
  const authFetch = useAuthFetch();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Account | null>(null);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);

  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newBalance, setNewBalance] = useState("");
  const [newContributions, setNewContributions] = useState("");

  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editBalance, setEditBalance] = useState("");
  const [editContributions, setEditContributions] = useState("");

  const fetchAccounts = useCallback(async () => {
    try {
      const res = await authFetch("/accounts/");
      const data = await res.json();
      setAccounts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching accounts:", err);
    } finally {
      setIsLoading(false);
      onReady?.();
    }
  }, [authFetch]);

  useEffect(() => { fetchAccounts(); }, [fetchAccounts]);

  // ─── Add ──────────────────────────────────────────────────────────
  function resetAddForm() {
    setNewName(""); setNewCategory(""); setNewBalance(""); setNewContributions("");
  }

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!newName.trim() || !newCategory || !newBalance || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await authFetch("/accounts/", {
        method: "POST",
        body: JSON.stringify({
          name: newName,
          category: newCategory,
          balance: parseFloat(newBalance),
          total_contributions: newCategory === "Investment" ? parseFloat(newContributions || "0") : 0,
        }),
      });
      if (!res.ok) throw new Error("Failed to create account");
      toast.success(`Account "${newName}" created`);
      resetAddForm();
      setAddOpen(false);
      fetchAccounts();
    } catch (err) {
      toast.error("Couldn't create the account. Please try again.");
      console.error("Error adding account:", err);
    } finally {
      setIsSubmitting(false);
    }
  }

  // ─── Edit ─────────────────────────────────────────────────────────
  function openEdit(account: Account) {
    setEditingAccount(account);
    setEditName(account.name);
    setEditCategory(account.category);
    setEditBalance(account.balance.toString());
    setEditContributions(account.total_contributions?.toString() ?? "0");
    setEditOpen(true);
  }

  async function handleEdit(e: FormEvent) {
    e.preventDefault();
    if (!editingAccount || !editName.trim() || !editCategory || !editBalance || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await authFetch(`/accounts/${editingAccount.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: editName,
          category: editCategory,
          balance: parseFloat(editBalance),
          total_contributions: editCategory === "Investment" ? parseFloat(editContributions || "0") : 0,
        }),
      });
      if (!res.ok) throw new Error("Failed to update account");
      toast.success(`Account "${editName}" updated`);
      setEditOpen(false);
      setEditingAccount(null);
      fetchAccounts();
    } catch (err) {
      toast.error("Couldn't save the account changes. Please try again.");
      console.error("Error editing account:", err);
    } finally {
      setIsSubmitting(false);
    }
  }

  // ─── Delete ───────────────────────────────────────────────────────
  async function handleDelete() {
    if (!deleteTarget || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await authFetch(`/accounts/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete account");
      toast.success(`Account "${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
      fetchAccounts();
    } catch (err) {
      toast.error("Couldn't delete the account. Please try again.");
      console.error("Error deleting account:", err);
    } finally {
      setIsSubmitting(false);
    }
  }

  // ─── Computed ─────────────────────────────────────────────────────
  const totalCash = accounts.filter((a) => a.category === "Cash").reduce((s, a) => s + a.balance, 0);
  const totalInvestments = accounts.filter((a) => a.category === "Investment").reduce((s, a) => s + a.balance, 0);
  const totalLiabilities = accounts.filter((a) => a.category === "Liability").reduce((s, a) => s + a.balance, 0);
  const totalContributions = accounts.filter((a) => a.category === "Investment").reduce((s, a) => s + (a.total_contributions ?? 0), 0);
  const totalReturn = totalInvestments - totalContributions;

  // ─── Render ───────────────────────────────────────────────────────
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle className="text-xl font-semibold flex items-center gap-2">
            <Landmark className="h-5 w-5" />
            Financial Accounts
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {accounts.length}/{MAX_ACCOUNTS} accounts
          </p>
        </div>
        <Button 
          size="sm" 
          onClick={() => setAddOpen(true)}
          disabled={accounts.length >= MAX_ACCOUNTS}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Account
        </Button>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* ── Summary metrics ── */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg border p-3 space-y-1">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Banknote className="h-3.5 w-3.5 text-gain" /> Total Cash
            </p>
            <p className="text-lg font-semibold text-gain dark:text-gain">${fmt(totalCash)}</p>
          </div>
          <div className="rounded-lg border p-3 space-y-1">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5 text-lavender-strong" /> Total Investments
            </p>
            <p className="text-lg font-semibold text-lavender-strong dark:text-lavender-strong">${fmt(totalInvestments)}</p>
            {totalContributions > 0 && (
              <p className={`text-[11px] font-semibold ${totalReturn >= 0 ? "text-gain" : "text-loss"}`}>
                {totalReturn >= 0 ? "+" : ""}{((totalReturn / totalContributions) * 100).toFixed(1)}% return
              </p>
            )}
          </div>
          <div className="rounded-lg border p-3 space-y-1">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <CreditCard className="h-3.5 w-3.5 text-loss" /> Total Liabilities
            </p>
            <p className="text-lg font-semibold text-loss dark:text-loss">${fmt(totalLiabilities)}</p>
          </div>
        </div>

        {/* ── Table ── */}
        {isLoading ? (
          <p className="text-center text-muted-foreground py-8">Loading…</p>
        ) : accounts.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Landmark className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p className="font-medium">No accounts yet</p>
            <p className="text-sm mt-1">Click &quot;Add Account&quot; to get started.</p>
          </div>
        ) : (
          <div className="max-h-[400px] overflow-y-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Balance</TableHead>
                <TableHead className="text-right w-[100px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {accounts.map((account) => {
                const style = CATEGORY_STYLE[account.category] ?? CATEGORY_STYLE.Cash;
                const isInvestment = account.category === "Investment";
                const contribs = account.total_contributions ?? 0;
                const ret = isInvestment ? account.balance - contribs : null;
                const roi = isInvestment && contribs > 0 ? ((ret! / contribs) * 100) : null;
                return (
                  <TableRow key={account.id} className="group">
                    <TableCell className="font-medium">{account.name}</TableCell>
                    <TableCell>
                      <span className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
                        style.bg, style.text,
                      )}>
                        {style.icon}
                        {account.category}
                      </span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      <div>
                        <p>${fmt(account.balance)}</p>
                        {isInvestment && roi !== null && (
                          <p className={`text-[11px] font-medium tabular-nums ${
                            roi >= 0 ? "text-gain" : "text-loss"
                          }`}>
                            {roi >= 0 ? "+" : ""}{roi.toFixed(1)}% ROI
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost" size="sm" className="h-7 w-7 p-0"
                          onClick={() => openEdit(account)}
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                          onClick={() => setDeleteTarget(account)}
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          </div>
        )}
      </CardContent>

      {/* ════════════════════ Add Account Dialog ════════════════════ */}
      <Dialog open={addOpen} onOpenChange={(v) => { setAddOpen(v); if (!v) resetAddForm(); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Account</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="acc-name">Name</Label>
              <Input id="acc-name" placeholder="e.g. CommBank Everyday" value={newName}
                onChange={(e) => setNewName(e.target.value)} maxLength={50} required />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={newCategory} onValueChange={setNewCategory}>
                <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                <SelectContent>
                  {CATEGORY_OPTIONS.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      <span className="flex items-center gap-2">{CATEGORY_STYLE[cat].icon}{cat}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="acc-balance">Current Balance</Label>
              <Input id="acc-balance" type="number" step="0.01" min="0" max="1000000000" prefix="$"
                placeholder="0.00" value={newBalance} onChange={(e) => setNewBalance(e.target.value)} required />
            </div>
            {newCategory === "Investment" && (
              <div className="space-y-2 rounded-lg border border-lavender bg-lavender-soft/50 p-3">
                <Label htmlFor="acc-contrib" className="flex items-center gap-1.5 text-lavender-strong">
                  <PlusCircle className="h-3.5 w-3.5" /> Total Contributions
                </Label>
                <Input id="acc-contrib" type="number" step="0.01" min="0" max="1000000000" prefix="$"
                  placeholder="0.00" value={newContributions} onChange={(e) => setNewContributions(e.target.value)} />
                <p className="text-[11px] text-lavender-strong">How much have you personally deposited into this account in total?</p>
              </div>
            )}
            <DialogFooter>
              <DialogClose asChild><Button type="button" variant="outline" disabled={isSubmitting}>Cancel</Button></DialogClose>
              <Button type="submit" disabled={!newName.trim() || !newCategory || !newBalance || isSubmitting}>
                {isSubmitting ? "Adding..." : "Add Account"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ════════════════════ Edit Account Dialog ═══════════════════ */}
      <Dialog open={editOpen} onOpenChange={(v) => { setEditOpen(v); if (!v) setEditingAccount(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit {editingAccount?.name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-acc-name">Name</Label>
              <Input id="edit-acc-name" placeholder="e.g. CommBank Everyday" value={editName}
                onChange={(e) => setEditName(e.target.value)} maxLength={50} required />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={editCategory} onValueChange={setEditCategory}>
                <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                <SelectContent>
                  {CATEGORY_OPTIONS.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      <span className="flex items-center gap-2">{CATEGORY_STYLE[cat].icon}{cat}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-acc-balance">Current Balance</Label>
              <Input id="edit-acc-balance" type="number" step="0.01" min="0" max="1000000000" prefix="$"
                placeholder="0.00" value={editBalance} onChange={(e) => setEditBalance(e.target.value)} required />
            </div>
            {editCategory === "Investment" && (
              <div className="space-y-2 rounded-lg border border-lavender bg-lavender-soft/50 p-3">
                <Label htmlFor="edit-contrib" className="flex items-center gap-1.5 text-lavender-strong">
                  <PlusCircle className="h-3.5 w-3.5" /> Total Contributions
                </Label>
                <Input id="edit-contrib" type="number" step="0.01" min="0" max="1000000000" prefix="$"
                  placeholder="0.00" value={editContributions} onChange={(e) => setEditContributions(e.target.value)} />
                <p className="text-[11px] text-lavender-strong">Cumulative amount you&apos;ve personally deposited into this account.</p>
              </div>
            )}
            <DialogFooter>
              <DialogClose asChild><Button type="button" variant="outline" disabled={isSubmitting}>Cancel</Button></DialogClose>
              <Button type="submit" disabled={!editName.trim() || !editCategory || !editBalance || isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ════════════════════ Delete Confirm Dialog ═════════════════ */}
      <Dialog open={!!deleteTarget} onOpenChange={(v) => { if (!v) setDeleteTarget(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Account</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <span className="font-medium">{deleteTarget?.name}</span>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {deleteTarget && (
            <div className="rounded-md bg-muted p-3 text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Category</span>
                <span>{deleteTarget.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Balance</span>
                <span className="font-medium">${fmt(deleteTarget.balance)}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline" disabled={isSubmitting}>Cancel</Button></DialogClose>
            <Button variant="destructive" onClick={handleDelete} disabled={isSubmitting}>
              {isSubmitting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
