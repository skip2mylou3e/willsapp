"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { Plus, Trash2, PieChart, AlertCircle, Users } from "lucide-react";
import type { WillFormState, ResiduaryShareData, FamilyMemberData, BeneficiaryData } from "../will-wizard";

interface ResiduaryEstateStepProps {
  formState: WillFormState;
  updateFormState: (updates: Partial<WillFormState>) => void;
  familyMembers: FamilyMemberData[];
}

export function ResiduaryEstateStep({
  formState,
  updateFormState,
  familyMembers,
}: ResiduaryEstateStepProps) {
  const [isAddingShare, setIsAddingShare] = useState(false);
  const [isAddingBeneficiary, setIsAddingBeneficiary] = useState(false);
  const [newShare, setNewShare] = useState<Partial<ResiduaryShareData>>({
    percentage: 0,
    distributionMethod: "PER_STIRPES",
    order: 1,
  });
  const [newBeneficiary, setNewBeneficiary] = useState<Partial<BeneficiaryData>>({
    isOrganization: false,
    type: "RESIDUARY",
    survivorshipDays: 30,
    tempId: "",
  });

  const generateTempId = () => `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  // Get residuary beneficiaries (from all beneficiaries list or create new ones)
  const residuaryBeneficiaries = formState.beneficiaries.filter(
    (b) => b.type === "RESIDUARY" || formState.residuaryShares.some((s) => s.beneficiaryTempId === b.tempId)
  );

  // Calculate totals
  const totalPercentage = formState.residuaryShares.reduce((sum, s) => sum + s.percentage, 0);
  const remainingPercentage = 100 - totalPercentage;

  const addBeneficiary = () => {
    const beneficiary: BeneficiaryData = {
      ...newBeneficiary as BeneficiaryData,
      tempId: generateTempId(),
      type: "RESIDUARY",
    };

    updateFormState({
      beneficiaries: [...formState.beneficiaries, beneficiary],
    });

    setNewBeneficiary({
      isOrganization: false,
      type: "RESIDUARY",
      survivorshipDays: 30,
      tempId: "",
    });
    setIsAddingBeneficiary(false);
  };

  const addShare = () => {
    const share: ResiduaryShareData = {
      ...newShare as ResiduaryShareData,
      order: formState.residuaryShares.length + 1,
    };

    updateFormState({
      residuaryShares: [...formState.residuaryShares, share],
    });

    setNewShare({
      percentage: remainingPercentage - (newShare.percentage || 0),
      distributionMethod: "PER_STIRPES",
      order: 1,
    });
    setIsAddingShare(false);
  };

  const removeShare = (index: number) => {
    updateFormState({
      residuaryShares: formState.residuaryShares.filter((_, i) => i !== index),
    });
  };

  const removeBeneficiary = (tempId: string) => {
    updateFormState({
      beneficiaries: formState.beneficiaries.filter((b) => b.tempId !== tempId),
      residuaryShares: formState.residuaryShares.filter((s) => s.beneficiaryTempId !== tempId),
    });
  };

  const getBeneficiaryName = (tempId: string) => {
    const ben = formState.beneficiaries.find((b) => b.tempId === tempId);
    if (!ben) return "Unknown";
    if (ben.isOrganization) return ben.organizationName || "Organization";
    if (ben.familyMemberId) {
      const member = familyMembers.find((m) => m.id === ben.familyMemberId);
      return member ? `${member.firstName} ${member.lastName}` : "Family Member";
    }
    return `${ben.firstName} ${ben.lastName}`;
  };

  // Get living family members for selection
  const livingFamilyMembers = familyMembers.filter((m) => !m.isDeceased);

  // Get available beneficiaries (not yet assigned a share)
  const availableBeneficiaries = formState.beneficiaries.filter(
    (b) => b.type === "RESIDUARY" && !formState.residuaryShares.some((s) => s.beneficiaryTempId === b.tempId)
  );

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-2">Residuary Estate Distribution</h3>
        <p className="text-sm text-muted-foreground">
          The residuary estate is everything remaining after specific gifts, debts, and expenses
          are paid. Define how it should be distributed among beneficiaries.
        </p>
      </div>

      {/* Distribution Summary */}
      <Card className={totalPercentage === 100 ? "bg-green-50 dark:bg-green-950" : ""}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <PieChart className="h-8 w-8 text-primary" />
              <div>
                <p className="font-medium">Distribution Total</p>
                <p className="text-sm text-muted-foreground">
                  {totalPercentage}% allocated
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold">{totalPercentage}%</p>
              {totalPercentage !== 100 && (
                <p className="text-sm text-amber-600">
                  {remainingPercentage}% remaining
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {totalPercentage !== 100 && formState.residuaryShares.length > 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            The residuary distribution must total exactly 100%. Currently {totalPercentage}% is allocated.
          </AlertDescription>
        </Alert>
      )}

      {/* Residuary Beneficiaries */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-medium">Residuary Beneficiaries</h4>
          <Button variant="outline" size="sm" onClick={() => setIsAddingBeneficiary(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Beneficiary
          </Button>
        </div>

        {residuaryBeneficiaries.length === 0 && formState.residuaryShares.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <Users className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-2">
                No residuary beneficiaries defined.
              </p>
              <p className="text-sm text-muted-foreground">
                Add beneficiaries who will receive shares of the residuary estate.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="flex flex-wrap gap-2">
            {residuaryBeneficiaries.map((ben) => (
              <Badge
                key={ben.tempId}
                variant="secondary"
                className="py-1.5 px-3 flex items-center gap-2"
              >
                {ben.isOrganization
                  ? ben.organizationName
                  : ben.familyMemberId
                  ? (() => {
                      const member = familyMembers.find((m) => m.id === ben.familyMemberId);
                      return member ? `${member.firstName} ${member.lastName}` : "Family Member";
                    })()
                  : `${ben.firstName} ${ben.lastName}`}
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

      {/* Distribution Shares */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-medium">Distribution Shares</h4>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAddingShare(true)}
            disabled={availableBeneficiaries.length === 0 && residuaryBeneficiaries.length === 0}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Share
          </Button>
        </div>

        {formState.residuaryShares.length === 0 ? (
          <Card>
            <CardContent className="text-center py-6">
              <p className="text-muted-foreground text-sm">
                No distribution shares defined. Add shares to allocate percentages to beneficiaries.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {formState.residuaryShares.map((share, index) => (
              <ShareCard
                key={index}
                share={share}
                beneficiaryName={getBeneficiaryName(share.beneficiaryTempId)}
                onRemove={() => removeShare(index)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Quick Distribution Options */}
      {residuaryBeneficiaries.length >= 2 && formState.residuaryShares.length === 0 && (
        <Card>
          <CardContent className="p-4">
            <h4 className="font-medium mb-3">Quick Distribution</h4>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const equalShare = Math.floor(100 / residuaryBeneficiaries.length);
                  const remainder = 100 - equalShare * residuaryBeneficiaries.length;
                  const shares: ResiduaryShareData[] = residuaryBeneficiaries.map((ben, idx) => ({
                    beneficiaryTempId: ben.tempId,
                    percentage: equalShare + (idx === 0 ? remainder : 0),
                    distributionMethod: "PER_STIRPES",
                    order: idx + 1,
                  }));
                  updateFormState({ residuaryShares: shares });
                }}
              >
                Equal Shares
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Beneficiary Dialog */}
      <Dialog open={isAddingBeneficiary} onOpenChange={setIsAddingBeneficiary}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Residuary Beneficiary</DialogTitle>
            <DialogDescription>
              Add a beneficiary to receive a share of the residuary estate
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
                    familyMemberId: undefined,
                    firstName: undefined,
                    lastName: undefined,
                    organizationName: undefined,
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
                  />
                </div>
                <div className="space-y-2">
                  <Label>Charity Number (Optional)</Label>
                  <Input
                    value={newBeneficiary.charityNumber || ""}
                    onChange={(e) =>
                      setNewBeneficiary({ ...newBeneficiary, charityNumber: e.target.value })
                    }
                  />
                </div>
              </>
            ) : (
              <>
                {livingFamilyMembers.length > 0 && (
                  <div className="space-y-2">
                    <Label>Select from Family</Label>
                    <Select
                      value={newBeneficiary.familyMemberId || "OTHER"}
                      onValueChange={(value) => {
                        if (value === "OTHER") {
                          setNewBeneficiary({
                            ...newBeneficiary,
                            familyMemberId: undefined,
                          });
                        } else {
                          const member = familyMembers.find((m) => m.id === value);
                          setNewBeneficiary({
                            ...newBeneficiary,
                            familyMemberId: value,
                            firstName: member?.firstName,
                            lastName: member?.lastName,
                            relationship: member?.relationship,
                          });
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select family member..." />
                      </SelectTrigger>
                      <SelectContent>
                        {livingFamilyMembers.map((member) => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.firstName} {member.lastName} ({member.relationship.toLowerCase()})
                          </SelectItem>
                        ))}
                        <SelectItem value="OTHER">Other Person</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {!newBeneficiary.familyMemberId && (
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
                      />
                    </div>
                  </>
                )}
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
                  : !newBeneficiary.familyMemberId &&
                    (!newBeneficiary.firstName || !newBeneficiary.lastName)
              }
            >
              Add Beneficiary
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Share Dialog */}
      <Dialog open={isAddingShare} onOpenChange={setIsAddingShare}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Distribution Share</DialogTitle>
            <DialogDescription>
              Assign a percentage of the residuary estate to a beneficiary
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Beneficiary</Label>
              <Select
                value={newShare.beneficiaryTempId}
                onValueChange={(value) =>
                  setNewShare({ ...newShare, beneficiaryTempId: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select beneficiary..." />
                </SelectTrigger>
                <SelectContent>
                  {residuaryBeneficiaries
                    .filter((b) => !formState.residuaryShares.some((s) => s.beneficiaryTempId === b.tempId))
                    .map((ben) => (
                      <SelectItem key={ben.tempId} value={ben.tempId}>
                        {getBeneficiaryName(ben.tempId)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Percentage (%)</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min="0"
                  max={remainingPercentage}
                  value={newShare.percentage || ""}
                  onChange={(e) =>
                    setNewShare({ ...newShare, percentage: parseFloat(e.target.value) || 0 })
                  }
                />
                <span className="text-muted-foreground">%</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {remainingPercentage}% available to allocate
              </p>
            </div>

            <div className="space-y-2">
              <Label>Distribution Method</Label>
              <Select
                value={newShare.distributionMethod}
                onValueChange={(value: "PER_STIRPES" | "PER_CAPITA") =>
                  setNewShare({ ...newShare, distributionMethod: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PER_STIRPES">
                    Per Stirpes (share passes to descendants)
                  </SelectItem>
                  <SelectItem value="PER_CAPITA">
                    Per Capita (share redistributed equally)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Contingency (Optional)</Label>
              <Textarea
                value={newShare.contingency || ""}
                onChange={(e) => setNewShare({ ...newShare, contingency: e.target.value })}
                placeholder="What happens if this beneficiary predeceases..."
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddingShare(false)}>
              Cancel
            </Button>
            <Button
              onClick={addShare}
              disabled={
                !newShare.beneficiaryTempId ||
                !newShare.percentage ||
                newShare.percentage <= 0 ||
                newShare.percentage > remainingPercentage
              }
            >
              Add Share
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Share Card Component
function ShareCard({
  share,
  beneficiaryName,
  onRemove,
}: {
  share: ResiduaryShareData;
  beneficiaryName: string;
  onRemove: () => void;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-primary/10 p-3 rounded-full">
              <span className="text-lg font-bold text-primary">{share.percentage}%</span>
            </div>
            <div>
              <p className="font-medium">{beneficiaryName}</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-xs">
                  {share.distributionMethod === "PER_STIRPES" ? "Per Stirpes" : "Per Capita"}
                </Badge>
              </div>
              {share.contingency && (
                <p className="text-xs text-muted-foreground mt-1">
                  {share.contingency}
                </p>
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
