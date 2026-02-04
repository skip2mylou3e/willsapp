"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Plus, Trash2, Gift, Home, DollarSign, Heart, Package } from "lucide-react";
import type { WillFormState, GiftData, BeneficiaryData, AssetData } from "../will-wizard";

interface SpecificGiftsStepProps {
  formState: WillFormState;
  updateFormState: (updates: Partial<WillFormState>) => void;
  assets: AssetData[];
  beneficiaries: BeneficiaryData[];
}

const GIFT_TYPE_LABELS: Record<string, string> = {
  SPECIFIC_ASSET: "Specific Asset",
  SPECIFIC_CASH: "Cash Bequest",
  REAL_PROPERTY: "Real Property",
  PERSONAL_PROPERTY: "Personal Property",
  CHARITABLE: "Charitable Gift",
};

const GIFT_TYPE_ICONS: Record<string, React.ReactNode> = {
  SPECIFIC_ASSET: <Package className="h-4 w-4" />,
  SPECIFIC_CASH: <DollarSign className="h-4 w-4" />,
  REAL_PROPERTY: <Home className="h-4 w-4" />,
  PERSONAL_PROPERTY: <Gift className="h-4 w-4" />,
  CHARITABLE: <Heart className="h-4 w-4" />,
};

export function SpecificGiftsStep({
  formState,
  updateFormState,
  assets,
  beneficiaries,
}: SpecificGiftsStepProps) {
  const [isAddingGift, setIsAddingGift] = useState(false);
  const [isAddingBeneficiary, setIsAddingBeneficiary] = useState(false);
  const [newGift, setNewGift] = useState<Partial<GiftData>>({
    type: "SPECIFIC_CASH",
    subjectToMortgage: false,
  });
  const [newBeneficiary, setNewBeneficiary] = useState<Partial<BeneficiaryData>>({
    isOrganization: false,
    type: "SPECIFIC",
    survivorshipDays: 30,
    tempId: "",
  });

  const formatCurrency = (amount: number | undefined) => {
    if (!amount) return "";
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: "CAD",
    }).format(amount);
  };

  const generateTempId = () => `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const addBeneficiary = () => {
    const beneficiary: BeneficiaryData = {
      ...newBeneficiary as BeneficiaryData,
      tempId: generateTempId(),
    };

    updateFormState({
      beneficiaries: [...formState.beneficiaries, beneficiary],
    });

    setNewBeneficiary({
      isOrganization: false,
      type: "SPECIFIC",
      survivorshipDays: 30,
      tempId: "",
    });
    setIsAddingBeneficiary(false);
  };

  const addGift = () => {
    const gift: GiftData = {
      ...newGift as GiftData,
    };

    updateFormState({
      gifts: [...formState.gifts, gift],
    });

    setNewGift({
      type: "SPECIFIC_CASH",
      subjectToMortgage: false,
    });
    setIsAddingGift(false);
  };

  const removeGift = (index: number) => {
    updateFormState({
      gifts: formState.gifts.filter((_, i) => i !== index),
    });
  };

  const removeBeneficiary = (tempId: string) => {
    updateFormState({
      beneficiaries: formState.beneficiaries.filter((b) => b.tempId !== tempId),
      gifts: formState.gifts.filter((g) => g.beneficiaryTempId !== tempId),
    });
  };

  const getBeneficiaryName = (tempId: string) => {
    const ben = formState.beneficiaries.find((b) => b.tempId === tempId);
    if (!ben) return "Unknown";
    if (ben.isOrganization) return ben.organizationName || "Organization";
    return `${ben.firstName} ${ben.lastName}`;
  };

  const getAssetDescription = (assetId?: string) => {
    if (!assetId) return null;
    const asset = assets.find((a) => a.id === assetId);
    return asset?.description;
  };

  // Separate beneficiaries by type
  const specificBeneficiaries = formState.beneficiaries.filter((b) => b.type === "SPECIFIC");
  const charityBeneficiaries = formState.beneficiaries.filter((b) => b.isOrganization);

  // Group gifts by type
  const realPropertyGifts = formState.gifts.filter((g) => g.type === "REAL_PROPERTY");
  const cashGifts = formState.gifts.filter((g) => g.type === "SPECIFIC_CASH");
  const assetGifts = formState.gifts.filter((g) => g.type === "SPECIFIC_ASSET");
  const personalPropertyGifts = formState.gifts.filter((g) => g.type === "PERSONAL_PROPERTY");
  const charitableGifts = formState.gifts.filter((g) => g.type === "CHARITABLE");

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-2">Specific Gifts</h3>
        <p className="text-sm text-muted-foreground">
          Define specific bequests of property, cash, or assets to named beneficiaries.
          The residue (everything not specifically gifted) will be handled in the next step.
        </p>
      </div>

      {/* Beneficiaries Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-medium">Gift Recipients</h4>
          <Button variant="outline" size="sm" onClick={() => setIsAddingBeneficiary(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Recipient
          </Button>
        </div>

        {formState.beneficiaries.length === 0 ? (
          <Card>
            <CardContent className="text-center py-6">
              <p className="text-muted-foreground text-sm">
                No beneficiaries added yet. Add recipients to assign specific gifts.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="flex flex-wrap gap-2">
            {formState.beneficiaries.map((ben) => (
              <Badge
                key={ben.tempId}
                variant="secondary"
                className="py-1.5 px-3 flex items-center gap-2"
              >
                {ben.isOrganization ? (
                  <>
                    <Heart className="h-3 w-3" />
                    {ben.organizationName}
                  </>
                ) : (
                  <>
                    {ben.firstName} {ben.lastName}
                  </>
                )}
                <button
                  onClick={() => removeBeneficiary(ben.tempId)}
                  className="ml-1 hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Gifts Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-medium">Specific Gifts ({formState.gifts.length})</h4>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAddingGift(true)}
            disabled={formState.beneficiaries.length === 0}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Gift
          </Button>
        </div>

        {formState.gifts.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <Gift className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-2">
                No specific gifts defined yet.
              </p>
              <p className="text-sm text-muted-foreground">
                Specific gifts are distributed before the residue. If you don&apos;t have
                specific gifts, you can skip to the residuary estate step.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {/* Real Property Gifts */}
            {realPropertyGifts.length > 0 && (
              <div className="space-y-2">
                <h5 className="text-sm font-medium flex items-center gap-2">
                  <Home className="h-4 w-4" /> Real Property
                </h5>
                {realPropertyGifts.map((gift, index) => (
                  <GiftCard
                    key={index}
                    gift={gift}
                    beneficiaryName={getBeneficiaryName(gift.beneficiaryTempId)}
                    onRemove={() => removeGift(formState.gifts.indexOf(gift))}
                  />
                ))}
              </div>
            )}

            {/* Cash Bequests */}
            {cashGifts.length > 0 && (
              <div className="space-y-2">
                <h5 className="text-sm font-medium flex items-center gap-2">
                  <DollarSign className="h-4 w-4" /> Cash Bequests
                </h5>
                {cashGifts.map((gift, index) => (
                  <GiftCard
                    key={index}
                    gift={gift}
                    beneficiaryName={getBeneficiaryName(gift.beneficiaryTempId)}
                    onRemove={() => removeGift(formState.gifts.indexOf(gift))}
                  />
                ))}
              </div>
            )}

            {/* Specific Assets */}
            {assetGifts.length > 0 && (
              <div className="space-y-2">
                <h5 className="text-sm font-medium flex items-center gap-2">
                  <Package className="h-4 w-4" /> Specific Assets
                </h5>
                {assetGifts.map((gift, index) => (
                  <GiftCard
                    key={index}
                    gift={gift}
                    beneficiaryName={getBeneficiaryName(gift.beneficiaryTempId)}
                    assetDescription={getAssetDescription(gift.assetId)}
                    onRemove={() => removeGift(formState.gifts.indexOf(gift))}
                  />
                ))}
              </div>
            )}

            {/* Personal Property */}
            {personalPropertyGifts.length > 0 && (
              <div className="space-y-2">
                <h5 className="text-sm font-medium flex items-center gap-2">
                  <Gift className="h-4 w-4" /> Personal Property
                </h5>
                {personalPropertyGifts.map((gift, index) => (
                  <GiftCard
                    key={index}
                    gift={gift}
                    beneficiaryName={getBeneficiaryName(gift.beneficiaryTempId)}
                    onRemove={() => removeGift(formState.gifts.indexOf(gift))}
                  />
                ))}
              </div>
            )}

            {/* Charitable */}
            {charitableGifts.length > 0 && (
              <div className="space-y-2">
                <h5 className="text-sm font-medium flex items-center gap-2">
                  <Heart className="h-4 w-4" /> Charitable Gifts
                </h5>
                {charitableGifts.map((gift, index) => (
                  <GiftCard
                    key={index}
                    gift={gift}
                    beneficiaryName={getBeneficiaryName(gift.beneficiaryTempId)}
                    onRemove={() => removeGift(formState.gifts.indexOf(gift))}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Beneficiary Dialog */}
      <Dialog open={isAddingBeneficiary} onOpenChange={setIsAddingBeneficiary}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Gift Recipient</DialogTitle>
            <DialogDescription>
              Add an individual or organization to receive a specific gift
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isOrganization"
                checked={newBeneficiary.isOrganization}
                onCheckedChange={(checked) =>
                  setNewBeneficiary({
                    ...newBeneficiary,
                    isOrganization: checked as boolean,
                    firstName: undefined,
                    lastName: undefined,
                    organizationName: undefined,
                    charityNumber: undefined,
                  })
                }
              />
              <Label htmlFor="isOrganization" className="font-normal">
                Organization/Charity
              </Label>
            </div>

            {newBeneficiary.isOrganization ? (
              <>
                <div className="space-y-2">
                  <Label>Organization Name</Label>
                  <Input
                    value={newBeneficiary.organizationName || ""}
                    onChange={(e) =>
                      setNewBeneficiary({ ...newBeneficiary, organizationName: e.target.value })
                    }
                    placeholder="e.g., Canadian Red Cross"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Charity Registration Number (Optional)</Label>
                  <Input
                    value={newBeneficiary.charityNumber || ""}
                    onChange={(e) =>
                      setNewBeneficiary({ ...newBeneficiary, charityNumber: e.target.value })
                    }
                    placeholder="e.g., 12345 6789 RR0001"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>First Name</Label>
                    <Input
                      value={newBeneficiary.firstName || ""}
                      onChange={(e) =>
                        setNewBeneficiary({ ...newBeneficiary, firstName: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Last Name</Label>
                    <Input
                      value={newBeneficiary.lastName || ""}
                      onChange={(e) =>
                        setNewBeneficiary({ ...newBeneficiary, lastName: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Relationship</Label>
                  <Input
                    value={newBeneficiary.relationship || ""}
                    onChange={(e) =>
                      setNewBeneficiary({ ...newBeneficiary, relationship: e.target.value })
                    }
                    placeholder="e.g., Friend, Neighbor, Colleague"
                  />
                </div>
              </>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddingBeneficiary(false)}>
              Cancel
            </Button>
            <Button
              onClick={addBeneficiary}
              disabled={
                newBeneficiary.isOrganization
                  ? !newBeneficiary.organizationName
                  : !newBeneficiary.firstName || !newBeneficiary.lastName
              }
            >
              Add Recipient
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Gift Dialog */}
      <Dialog open={isAddingGift} onOpenChange={setIsAddingGift}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Specific Gift</DialogTitle>
            <DialogDescription>
              Define a specific bequest to a beneficiary
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Gift Type</Label>
              <Select
                value={newGift.type}
                onValueChange={(value: GiftData["type"]) =>
                  setNewGift({ ...newGift, type: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SPECIFIC_CASH">Cash Bequest</SelectItem>
                  <SelectItem value="REAL_PROPERTY">Real Property</SelectItem>
                  <SelectItem value="SPECIFIC_ASSET">Specific Asset (from inventory)</SelectItem>
                  <SelectItem value="PERSONAL_PROPERTY">Personal Property</SelectItem>
                  <SelectItem value="CHARITABLE">Charitable Gift</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Beneficiary</Label>
              <Select
                value={newGift.beneficiaryTempId}
                onValueChange={(value) =>
                  setNewGift({ ...newGift, beneficiaryTempId: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select recipient..." />
                </SelectTrigger>
                <SelectContent>
                  {formState.beneficiaries.map((ben) => (
                    <SelectItem key={ben.tempId} value={ben.tempId}>
                      {ben.isOrganization
                        ? ben.organizationName
                        : `${ben.firstName} ${ben.lastName}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Type-specific fields */}
            {newGift.type === "SPECIFIC_CASH" && (
              <div className="space-y-2">
                <Label>Cash Amount ($)</Label>
                <Input
                  type="number"
                  value={newGift.cashAmount || ""}
                  onChange={(e) =>
                    setNewGift({ ...newGift, cashAmount: parseFloat(e.target.value) })
                  }
                  placeholder="0.00"
                />
              </div>
            )}

            {newGift.type === "REAL_PROPERTY" && (
              <>
                <div className="space-y-2">
                  <Label>Property Address</Label>
                  <Textarea
                    value={newGift.propertyAddress || ""}
                    onChange={(e) =>
                      setNewGift({ ...newGift, propertyAddress: e.target.value })
                    }
                    placeholder="Full address of the property..."
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="subjectToMortgage"
                    checked={newGift.subjectToMortgage}
                    onCheckedChange={(checked) =>
                      setNewGift({ ...newGift, subjectToMortgage: checked as boolean })
                    }
                  />
                  <Label htmlFor="subjectToMortgage" className="font-normal">
                    Subject to any existing mortgage
                  </Label>
                </div>
              </>
            )}

            {newGift.type === "SPECIFIC_ASSET" && (
              <div className="space-y-2">
                <Label>Select Asset</Label>
                <Select
                  value={newGift.assetId}
                  onValueChange={(value) => setNewGift({ ...newGift, assetId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select from inventory..." />
                  </SelectTrigger>
                  <SelectContent>
                    {assets.map((asset) => (
                      <SelectItem key={asset.id} value={asset.id}>
                        {asset.description}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {(newGift.type === "PERSONAL_PROPERTY" || newGift.type === "CHARITABLE") && (
              <div className="space-y-2">
                <Label>Gift Description</Label>
                <Textarea
                  value={newGift.giftDescription || ""}
                  onChange={(e) =>
                    setNewGift({ ...newGift, giftDescription: e.target.value })
                  }
                  placeholder="Describe the gift in detail..."
                />
              </div>
            )}

            {newGift.type === "CHARITABLE" && (
              <div className="space-y-2">
                <Label>Cash Amount ($) - Optional for cash gifts</Label>
                <Input
                  type="number"
                  value={newGift.cashAmount || ""}
                  onChange={(e) =>
                    setNewGift({ ...newGift, cashAmount: parseFloat(e.target.value) })
                  }
                  placeholder="0.00"
                />
              </div>
            )}

            {/* Advanced options */}
            <Accordion type="single" collapsible>
              <AccordionItem value="advanced">
                <AccordionTrigger>Conditions & Alternate (Optional)</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4 pt-2">
                    <div className="space-y-2">
                      <Label>Condition Precedent</Label>
                      <Textarea
                        value={newGift.conditionPrecedent || ""}
                        onChange={(e) =>
                          setNewGift({ ...newGift, conditionPrecedent: e.target.value })
                        }
                        placeholder="Condition that must be met to receive the gift..."
                        rows={2}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Alternate Disposition</Label>
                      <Textarea
                        value={newGift.alternateGiftover || ""}
                        onChange={(e) =>
                          setNewGift({ ...newGift, alternateGiftover: e.target.value })
                        }
                        placeholder="What happens if the beneficiary predeceases..."
                        rows={2}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Special Instructions</Label>
                      <Textarea
                        value={newGift.specificInstructions || ""}
                        onChange={(e) =>
                          setNewGift({ ...newGift, specificInstructions: e.target.value })
                        }
                        placeholder="Any additional instructions..."
                        rows={2}
                      />
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddingGift(false)}>
              Cancel
            </Button>
            <Button
              onClick={addGift}
              disabled={
                !newGift.beneficiaryTempId ||
                (newGift.type === "SPECIFIC_CASH" && !newGift.cashAmount) ||
                (newGift.type === "REAL_PROPERTY" && !newGift.propertyAddress) ||
                (newGift.type === "SPECIFIC_ASSET" && !newGift.assetId) ||
                (newGift.type === "PERSONAL_PROPERTY" && !newGift.giftDescription)
              }
            >
              Add Gift
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Gift Card Component
function GiftCard({
  gift,
  beneficiaryName,
  assetDescription,
  onRemove,
}: {
  gift: GiftData;
  beneficiaryName: string;
  assetDescription?: string | null;
  onRemove: () => void;
}) {
  const formatCurrency = (amount: number | undefined) => {
    if (!amount) return "";
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: "CAD",
    }).format(amount);
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-muted p-2 rounded-full">
              {GIFT_TYPE_ICONS[gift.type]}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">{beneficiaryName}</span>
                <Badge variant="outline">{GIFT_TYPE_LABELS[gift.type]}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {gift.type === "SPECIFIC_CASH" && formatCurrency(gift.cashAmount)}
                {gift.type === "REAL_PROPERTY" && gift.propertyAddress}
                {gift.type === "SPECIFIC_ASSET" && assetDescription}
                {gift.type === "PERSONAL_PROPERTY" && gift.giftDescription}
                {gift.type === "CHARITABLE" && (gift.giftDescription || formatCurrency(gift.cashAmount))}
              </p>
              {gift.subjectToMortgage && (
                <Badge variant="secondary" className="text-xs mt-1">
                  Subject to mortgage
                </Badge>
              )}
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onRemove}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
