"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Plus,
  Home,
  Landmark,
  Car,
  Gem,
  DollarSign,
  Building,
  CreditCard,
  Briefcase,
} from "lucide-react";
import type { WillFormState, AssetData, DebtData } from "../will-wizard";
import { useToast } from "@/components/ui/use-toast";

interface AssetInventoryStepProps {
  formState: WillFormState;
  updateFormState: (updates: Partial<WillFormState>) => void;
  assets: AssetData[];
  debts: DebtData[];
  clientId: string;
}

const ASSET_TYPES = [
  { value: "REAL_PROPERTY", label: "Real Property", icon: Home },
  { value: "BANK_ACCOUNT", label: "Bank Account", icon: Landmark },
  { value: "INVESTMENT", label: "Investment Account", icon: DollarSign },
  { value: "RRSP", label: "RRSP", icon: DollarSign },
  { value: "TFSA", label: "TFSA", icon: DollarSign },
  { value: "PENSION", label: "Pension", icon: Briefcase },
  { value: "LIFE_INSURANCE", label: "Life Insurance", icon: Building },
  { value: "VEHICLE", label: "Vehicle", icon: Car },
  { value: "JEWELRY", label: "Jewelry/Valuables", icon: Gem },
  { value: "BUSINESS", label: "Business Interest", icon: Building },
  { value: "OTHER", label: "Other", icon: Briefcase },
];

const DEBT_TYPES = [
  { value: "MORTGAGE", label: "Mortgage" },
  { value: "LOAN", label: "Personal Loan" },
  { value: "LINE_OF_CREDIT", label: "Line of Credit" },
  { value: "CREDIT_CARD", label: "Credit Card" },
  { value: "CAR_LOAN", label: "Car Loan" },
  { value: "OTHER", label: "Other Debt" },
];

export function AssetInventoryStep({
  formState,
  updateFormState,
  assets,
  debts,
  clientId,
}: AssetInventoryStepProps) {
  const { toast } = useToast();
  const [isAddingAsset, setIsAddingAsset] = useState(false);
  const [isAddingDebt, setIsAddingDebt] = useState(false);
  const [newAsset, setNewAsset] = useState({
    type: "",
    description: "",
    estimatedValue: "",
    location: "",
    accountNumber: "",
    institution: "",
    isJointOwned: false,
    jointOwnerName: "",
  });
  const [newDebt, setNewDebt] = useState({
    type: "",
    description: "",
    amount: "",
    creditor: "",
  });

  const formatCurrency = (amount: number | null | undefined) => {
    if (!amount) return "N/A";
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: "CAD",
    }).format(amount);
  };

  const handleAddAsset = async () => {
    try {
      const response = await fetch(`/api/clients/${clientId}/assets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newAsset,
          estimatedValue: newAsset.estimatedValue ? parseFloat(newAsset.estimatedValue) : null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add asset");
      }

      toast({
        title: "Success",
        description: "Asset added. The page will refresh to show the update.",
      });

      setNewAsset({
        type: "",
        description: "",
        estimatedValue: "",
        location: "",
        accountNumber: "",
        institution: "",
        isJointOwned: false,
        jointOwnerName: "",
      });
      setIsAddingAsset(false);
      window.location.reload();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add asset",
        variant: "destructive",
      });
    }
  };

  const handleAddDebt = async () => {
    try {
      const response = await fetch(`/api/clients/${clientId}/debts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newDebt,
          amount: newDebt.amount ? parseFloat(newDebt.amount) : null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add debt");
      }

      toast({
        title: "Success",
        description: "Debt added. The page will refresh to show the update.",
      });

      setNewDebt({
        type: "",
        description: "",
        amount: "",
        creditor: "",
      });
      setIsAddingDebt(false);
      window.location.reload();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add debt",
        variant: "destructive",
      });
    }
  };

  const getAssetIcon = (type: string) => {
    const assetType = ASSET_TYPES.find((t) => t.value === type);
    const Icon = assetType?.icon || Briefcase;
    return <Icon className="h-4 w-4" />;
  };

  // Calculate totals
  const totalAssets = assets.reduce((sum, a) => sum + (a.estimatedValue || 0), 0);
  const totalDebts = debts.reduce((sum, d) => sum + (d.amount || 0), 0);
  const netWorth = totalAssets - totalDebts;

  // Group assets by type
  const realProperty = assets.filter((a) => a.type === "REAL_PROPERTY");
  const financialAccounts = assets.filter((a) =>
    ["BANK_ACCOUNT", "INVESTMENT", "RRSP", "TFSA", "PENSION"].includes(a.type)
  );
  const insuranceAndBusiness = assets.filter((a) =>
    ["LIFE_INSURANCE", "BUSINESS"].includes(a.type)
  );
  const personalProperty = assets.filter((a) =>
    ["VEHICLE", "JEWELRY", "OTHER"].includes(a.type)
  );

  const renderAssetCard = (asset: AssetData) => (
    <Card key={asset.id}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-muted p-2 rounded-full">
              {getAssetIcon(asset.type)}
            </div>
            <div>
              <p className="font-medium">{asset.description}</p>
              <p className="text-sm text-muted-foreground">
                {asset.institution && `${asset.institution} • `}
                {asset.location}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-semibold">{formatCurrency(asset.estimatedValue)}</p>
            {asset.isJointOwned && (
              <Badge variant="secondary" className="text-xs">
                Joint: {asset.jointOwnerName}
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-2">Asset Inventory</h3>
        <p className="text-sm text-muted-foreground">
          Review the testator&apos;s assets and liabilities. These can be used for specific gifts.
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-green-50 dark:bg-green-950">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">Total Assets</p>
            <p className="text-2xl font-bold text-green-600">{formatCurrency(totalAssets)}</p>
          </CardContent>
        </Card>
        <Card className="bg-red-50 dark:bg-red-950">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">Total Debts</p>
            <p className="text-2xl font-bold text-red-600">{formatCurrency(totalDebts)}</p>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 dark:bg-blue-950">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">Estimated Net Worth</p>
            <p className="text-2xl font-bold text-blue-600">{formatCurrency(netWorth)}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="assets">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="assets">Assets ({assets.length})</TabsTrigger>
          <TabsTrigger value="debts">Debts ({debts.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="assets" className="space-y-4 mt-4">
          {/* Real Property */}
          {realProperty.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <Home className="h-4 w-4" /> Real Property
              </h4>
              {realProperty.map(renderAssetCard)}
            </div>
          )}

          {/* Financial Accounts */}
          {financialAccounts.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <Landmark className="h-4 w-4" /> Financial Accounts
              </h4>
              {financialAccounts.map(renderAssetCard)}
            </div>
          )}

          {/* Insurance & Business */}
          {insuranceAndBusiness.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <Building className="h-4 w-4" /> Insurance & Business
              </h4>
              {insuranceAndBusiness.map(renderAssetCard)}
            </div>
          )}

          {/* Personal Property */}
          {personalProperty.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <Gem className="h-4 w-4" /> Personal Property
              </h4>
              {personalProperty.map(renderAssetCard)}
            </div>
          )}

          {assets.length === 0 && (
            <Card>
              <CardContent className="text-center py-8">
                <Briefcase className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  No assets have been added to this client&apos;s profile.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Add Asset Dialog */}
          <Dialog open={isAddingAsset} onOpenChange={setIsAddingAsset}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add Asset
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Add Asset</DialogTitle>
                <DialogDescription>
                  Add an asset to the client&apos;s inventory
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Asset Type</Label>
                  <Select
                    value={newAsset.type}
                    onValueChange={(value) => setNewAsset({ ...newAsset, type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type..." />
                    </SelectTrigger>
                    <SelectContent>
                      {ASSET_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={newAsset.description}
                    onChange={(e) => setNewAsset({ ...newAsset, description: e.target.value })}
                    placeholder="e.g., Primary residence at 123 Main St..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Estimated Value ($)</Label>
                    <Input
                      type="number"
                      value={newAsset.estimatedValue}
                      onChange={(e) => setNewAsset({ ...newAsset, estimatedValue: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Location/Address</Label>
                    <Input
                      value={newAsset.location}
                      onChange={(e) => setNewAsset({ ...newAsset, location: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Institution</Label>
                    <Input
                      value={newAsset.institution}
                      onChange={(e) => setNewAsset({ ...newAsset, institution: e.target.value })}
                      placeholder="e.g., RBC, TD Bank"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Account Number</Label>
                    <Input
                      value={newAsset.accountNumber}
                      onChange={(e) => setNewAsset({ ...newAsset, accountNumber: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="isJointOwned"
                      checked={newAsset.isJointOwned}
                      onCheckedChange={(checked) =>
                        setNewAsset({ ...newAsset, isJointOwned: checked as boolean })
                      }
                    />
                    <Label htmlFor="isJointOwned" className="font-normal">
                      Jointly Owned
                    </Label>
                  </div>
                  {newAsset.isJointOwned && (
                    <Input
                      value={newAsset.jointOwnerName}
                      onChange={(e) => setNewAsset({ ...newAsset, jointOwnerName: e.target.value })}
                      placeholder="Joint owner's name"
                      className="mt-2"
                    />
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddingAsset(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleAddAsset}
                  disabled={!newAsset.type || !newAsset.description}
                >
                  Add Asset
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>

        <TabsContent value="debts" className="space-y-4 mt-4">
          {debts.map((debt) => (
            <Card key={debt.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-muted p-2 rounded-full">
                      <CreditCard className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium">{debt.description}</p>
                      <p className="text-sm text-muted-foreground">
                        {DEBT_TYPES.find((t) => t.value === debt.type)?.label || debt.type}
                        {debt.creditor && ` • ${debt.creditor}`}
                      </p>
                    </div>
                  </div>
                  <p className="font-semibold text-red-600">{formatCurrency(debt.amount)}</p>
                </div>
              </CardContent>
            </Card>
          ))}

          {debts.length === 0 && (
            <Card>
              <CardContent className="text-center py-8">
                <CreditCard className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  No debts have been recorded.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Add Debt Dialog */}
          <Dialog open={isAddingDebt} onOpenChange={setIsAddingDebt}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add Debt
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Debt</DialogTitle>
                <DialogDescription>
                  Record a debt or liability
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Debt Type</Label>
                  <Select
                    value={newDebt.type}
                    onValueChange={(value) => setNewDebt({ ...newDebt, type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type..." />
                    </SelectTrigger>
                    <SelectContent>
                      {DEBT_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input
                    value={newDebt.description}
                    onChange={(e) => setNewDebt({ ...newDebt, description: e.target.value })}
                    placeholder="e.g., Mortgage on primary residence"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Amount Owing ($)</Label>
                    <Input
                      type="number"
                      value={newDebt.amount}
                      onChange={(e) => setNewDebt({ ...newDebt, amount: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Creditor</Label>
                    <Input
                      value={newDebt.creditor}
                      onChange={(e) => setNewDebt({ ...newDebt, creditor: e.target.value })}
                      placeholder="e.g., RBC, VISA"
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddingDebt(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleAddDebt}
                  disabled={!newDebt.type || !newDebt.description}
                >
                  Add Debt
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>
      </Tabs>
    </div>
  );
}
