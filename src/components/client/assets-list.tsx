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
import { Checkbox } from "@/components/ui/checkbox";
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
import type { Asset } from "@prisma/client";

const assetTypeOptions = [
  { value: "REAL_ESTATE", label: "Real Estate" },
  { value: "BANK_ACCOUNT", label: "Bank Account" },
  { value: "INVESTMENT", label: "Investment" },
  { value: "RRSP", label: "RRSP" },
  { value: "TFSA", label: "TFSA" },
  { value: "PENSION", label: "Pension" },
  { value: "LIFE_INSURANCE", label: "Life Insurance" },
  { value: "VEHICLE", label: "Vehicle" },
  { value: "BUSINESS", label: "Business Interest" },
  { value: "PERSONAL_PROPERTY", label: "Personal Property" },
  { value: "JEWELRY", label: "Jewelry" },
  { value: "ART", label: "Art" },
  { value: "COLLECTIBLES", label: "Collectibles" },
  { value: "OTHER", label: "Other" },
];

interface AssetsListProps {
  clientId: string;
  assets: Asset[];
}

export function AssetsList({ clientId, assets }: AssetsListProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [formData, setFormData] = useState({
    type: "REAL_ESTATE",
    description: "",
    estimatedValue: "",
    location: "",
    accountNumber: "",
    institution: "",
    isJointOwned: false,
    jointOwnerName: "",
    notes: "",
  });
  const router = useRouter();
  const { toast } = useToast();

  const resetForm = () => {
    setFormData({
      type: "REAL_ESTATE",
      description: "",
      estimatedValue: "",
      location: "",
      accountNumber: "",
      institution: "",
      isJointOwned: false,
      jointOwnerName: "",
      notes: "",
    });
    setEditingAsset(null);
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      resetForm();
    }
  };

  const handleEdit = (asset: Asset) => {
    setEditingAsset(asset);
    setFormData({
      type: asset.type,
      description: asset.description,
      estimatedValue: asset.estimatedValue?.toString() || "",
      location: asset.location || "",
      accountNumber: asset.accountNumber || "",
      institution: asset.institution || "",
      isJointOwned: asset.isJointOwned,
      jointOwnerName: asset.jointOwnerName || "",
      notes: asset.notes || "",
    });
    setIsOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const url = editingAsset
        ? `/api/clients/${clientId}/assets/${editingAsset.id}`
        : `/api/clients/${clientId}/assets`;

      const response = await fetch(url, {
        method: editingAsset ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          estimatedValue: formData.estimatedValue
            ? parseFloat(formData.estimatedValue)
            : null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save asset");
      }

      toast({
        title: "Success",
        description: editingAsset ? "Asset updated" : "Asset added",
      });

      setIsOpen(false);
      resetForm();
      router.refresh();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save asset",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (assetId: string) => {
    if (!confirm("Are you sure you want to remove this asset?")) {
      return;
    }

    try {
      const response = await fetch(
        `/api/clients/${clientId}/assets/${assetId}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Failed to delete asset");
      }

      toast({
        title: "Success",
        description: "Asset removed",
      });

      router.refresh();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete asset",
        variant: "destructive",
      });
    }
  };

  const getAssetTypeLabel = (value: string) =>
    assetTypeOptions.find((a) => a.value === value)?.label || value;

  const totalValue = assets.reduce(
    (sum, asset) => sum + (Number(asset.estimatedValue) || 0),
    0
  );

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Assets</CardTitle>
          {totalValue > 0 && (
            <p className="text-sm text-muted-foreground mt-1">
              Total estimated value: {formatCurrency(totalValue)}
            </p>
          )}
        </div>
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Asset
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>
                  {editingAsset ? "Edit Asset" : "Add Asset"}
                </DialogTitle>
                <DialogDescription>
                  Enter the asset details
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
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
                      {assetTypeOptions.map((option) => (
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
                    placeholder="e.g., 123 Main Street, Toronto"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="estimatedValue">Estimated Value ($)</Label>
                  <Input
                    id="estimatedValue"
                    type="number"
                    step="0.01"
                    value={formData.estimatedValue}
                    onChange={(e) =>
                      setFormData({ ...formData, estimatedValue: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="institution">Institution</Label>
                  <Input
                    id="institution"
                    value={formData.institution}
                    onChange={(e) =>
                      setFormData({ ...formData, institution: e.target.value })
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
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isJointOwned"
                    checked={formData.isJointOwned}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        isJointOwned: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="isJointOwned">Joint Ownership</Label>
                </div>
                {formData.isJointOwned && (
                  <div className="space-y-2">
                    <Label htmlFor="jointOwnerName">Joint Owner Name</Label>
                    <Input
                      id="jointOwnerName"
                      value={formData.jointOwnerName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          jointOwnerName: e.target.value,
                        })
                      }
                    />
                  </div>
                )}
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
        {assets.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No assets added yet
          </p>
        ) : (
          <div className="space-y-3">
            {assets.map((asset) => (
              <div
                key={asset.id}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {getAssetTypeLabel(asset.type)}
                    </Badge>
                    {asset.isJointOwned && (
                      <Badge variant="secondary">Joint</Badge>
                    )}
                  </div>
                  <p className="font-medium mt-1 truncate">{asset.description}</p>
                  <p className="text-sm text-muted-foreground">
                    {asset.estimatedValue &&
                      formatCurrency(Number(asset.estimatedValue))}
                    {asset.institution && ` · ${asset.institution}`}
                  </p>
                </div>
                <div className="flex gap-1 ml-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(asset)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(asset.id)}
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
