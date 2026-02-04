"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Trash2, Edit } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { Debt } from "@prisma/client";

const debtTypeOptions = [
  { value: "MORTGAGE", label: "Mortgage" },
  { value: "LINE_OF_CREDIT", label: "Line of Credit" },
  { value: "CREDIT_CARD", label: "Credit Card" },
  { value: "PERSONAL_LOAN", label: "Personal Loan" },
  { value: "CAR_LOAN", label: "Car Loan" },
  { value: "STUDENT_LOAN", label: "Student Loan" },
  { value: "TAX_DEBT", label: "Tax Debt" },
  { value: "OTHER", label: "Other" },
];

interface DebtsListProps {
  clientId: string;
  debts: Debt[];
}

export function DebtsList({ clientId, debts }: DebtsListProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null);
  const [formData, setFormData] = useState({
    type: "MORTGAGE",
    description: "",
    amount: "",
    creditor: "",
    accountNumber: "",
    notes: "",
  });
  const router = useRouter();
  const { toast } = useToast();

  const resetForm = () => {
    setFormData({
      type: "MORTGAGE",
      description: "",
      amount: "",
      creditor: "",
      accountNumber: "",
      notes: "",
    });
    setEditingDebt(null);
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      resetForm();
    }
  };

  const handleEdit = (debt: Debt) => {
    setEditingDebt(debt);
    setFormData({
      type: debt.type,
      description: debt.description,
      amount: debt.amount?.toString() || "",
      creditor: debt.creditor || "",
      accountNumber: debt.accountNumber || "",
      notes: debt.notes || "",
    });
    setIsOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const url = editingDebt
        ? `/api/clients/${clientId}/debts/${editingDebt.id}`
        : `/api/clients/${clientId}/debts`;

      const response = await fetch(url, {
        method: editingDebt ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          amount: formData.amount ? parseFloat(formData.amount) : null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save debt");
      }

      toast({
        title: "Success",
        description: editingDebt ? "Debt updated" : "Debt added",
      });

      setIsOpen(false);
      resetForm();
      router.refresh();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save debt",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (debtId: string) => {
    if (!confirm("Are you sure you want to remove this debt?")) {
      return;
    }

    try {
      const response = await fetch(`/api/clients/${clientId}/debts/${debtId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete debt");
      }

      toast({
        title: "Success",
        description: "Debt removed",
      });

      router.refresh();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete debt",
        variant: "destructive",
      });
    }
  };

  const getDebtTypeLabel = (value: string) =>
    debtTypeOptions.find((d) => d.value === value)?.label || value;

  const totalDebt = debts.reduce(
    (sum, debt) => sum + (Number(debt.amount) || 0),
    0
  );

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Debts</CardTitle>
          {totalDebt > 0 && (
            <p className="text-sm text-muted-foreground mt-1">
              Total debt: {formatCurrency(totalDebt)}
            </p>
          )}
        </div>
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Debt
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>
                  {editingDebt ? "Edit Debt" : "Add Debt"}
                </DialogTitle>
                <DialogDescription>Enter the debt details</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) =>
                      setFormData({ ...formData, type: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {debtTypeOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="e.g., Home mortgage"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount ($)</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="creditor">Creditor</Label>
                  <Input
                    id="creditor"
                    value={formData.creditor}
                    onChange={(e) =>
                      setFormData({ ...formData, creditor: e.target.value })
                    }
                    placeholder="e.g., TD Bank"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="accountNumber">Account Number</Label>
                  <Input
                    id="accountNumber"
                    value={formData.accountNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, accountNumber: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData({ ...formData, notes: e.target.value })
                    }
                    rows={2}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Saving..." : "Save"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {debts.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No debts added yet
          </p>
        ) : (
          <div className="space-y-3">
            {debts.map((debt) => (
              <div
                key={debt.id}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div className="flex-1 min-w-0">
                  <Badge variant="outline">{getDebtTypeLabel(debt.type)}</Badge>
                  <p className="font-medium mt-1 truncate">{debt.description}</p>
                  <p className="text-sm text-muted-foreground">
                    {debt.amount && formatCurrency(Number(debt.amount))}
                    {debt.creditor && ` · ${debt.creditor}`}
                  </p>
                </div>
                <div className="flex gap-1 ml-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(debt)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(debt.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
