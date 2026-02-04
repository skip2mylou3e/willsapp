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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Plus, Trash2, Shield, Baby, Heart, Briefcase, AlertCircle } from "lucide-react";
import type { WillFormState, TrustData, FamilyMemberData } from "../will-wizard";

interface TrustProvisionsStepProps {
  formState: WillFormState;
  updateFormState: (updates: Partial<WillFormState>) => void;
  familyMembers: FamilyMemberData[];
}

const TRUST_TYPE_INFO: Record<string, { label: string; description: string; icon: React.ReactNode }> = {
  MINOR_CHILD: {
    label: "Minor Child Trust",
    description: "Holds assets until the child reaches a specified age",
    icon: <Baby className="h-4 w-4" />,
  },
  SPECIAL_NEEDS: {
    label: "Special Needs (Henson) Trust",
    description: "Preserves government benefits while providing supplemental support",
    icon: <Heart className="h-4 w-4" />,
  },
  SPENDTHRIFT: {
    label: "Spendthrift Trust",
    description: "Protects assets from creditors and provides structured distributions",
    icon: <Shield className="h-4 w-4" />,
  },
  DISCRETIONARY: {
    label: "Discretionary Trust",
    description: "Gives trustee full discretion over distributions",
    icon: <Briefcase className="h-4 w-4" />,
  },
  SPOUSAL: {
    label: "Spousal Trust",
    description: "Provides for spouse while preserving capital for children",
    icon: <Heart className="h-4 w-4" />,
  },
  LIFE_INTEREST: {
    label: "Life Interest Trust",
    description: "Income to one beneficiary, capital to another on death",
    icon: <Shield className="h-4 w-4" />,
  },
};

export function TrustProvisionsStep({
  formState,
  updateFormState,
  familyMembers,
}: TrustProvisionsStepProps) {
  const [isAddingTrust, setIsAddingTrust] = useState(false);
  const [useFamilyMember, setUseFamilyMember] = useState(true);
  const [newTrust, setNewTrust] = useState<Partial<TrustData>>({
    type: "MINOR_CHILD",
    distributionAge: 25,
    incomeDistribution: "DISCRETIONARY",
    isHensonTrust: false,
    staggeredDistribution: false,
    mandatoryIncome: false,
    discretionaryCapital: true,
  });

  const livingFamilyMembers = familyMembers.filter((m) => !m.isDeceased);

  const addTrust = () => {
    const trust: TrustData = {
      ...newTrust as TrustData,
      isHensonTrust: newTrust.type === "SPECIAL_NEEDS",
    };

    updateFormState({
      trusts: [...formState.trusts, trust],
    });

    setNewTrust({
      type: "MINOR_CHILD",
      distributionAge: 25,
      incomeDistribution: "DISCRETIONARY",
      isHensonTrust: false,
      staggeredDistribution: false,
      mandatoryIncome: false,
      discretionaryCapital: true,
    });
    setIsAddingTrust(false);
  };

  const removeTrust = (index: number) => {
    updateFormState({
      trusts: formState.trusts.filter((_, i) => i !== index),
    });
  };

  // Check if there are minor children that might need trusts
  const minorChildren = familyMembers.filter((m) => {
    if (m.isDeceased) return false;
    if (m.relationship !== "CHILD") return false;
    if (!m.dateOfBirth) return true;
    const age = new Date().getFullYear() - new Date(m.dateOfBirth).getFullYear();
    return age < 18;
  });

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-2">Trust Provisions</h3>
        <p className="text-sm text-muted-foreground">
          Create trusts to hold and manage assets for beneficiaries who need protection
          or structured distributions (e.g., minor children, disabled beneficiaries).
        </p>
      </div>

      {minorChildren.length > 0 && formState.trusts.length === 0 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            The testator has {minorChildren.length} minor child{minorChildren.length > 1 ? "ren" : ""}.
            Consider creating a trust to manage their inheritance until they reach an appropriate age.
          </AlertDescription>
        </Alert>
      )}

      {/* Trust Types Info */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-medium mb-3">Available Trust Types</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            {Object.entries(TRUST_TYPE_INFO).map(([type, info]) => (
              <div key={type} className="flex items-start gap-2">
                <div className="bg-muted p-1.5 rounded">{info.icon}</div>
                <div>
                  <p className="font-medium">{info.label}</p>
                  <p className="text-muted-foreground text-xs">{info.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Existing Trusts */}
      {formState.trusts.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <Shield className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-2">
              No trusts have been created.
            </p>
            <p className="text-sm text-muted-foreground">
              Trusts are optional but recommended for minor beneficiaries or those who need
              protection from creditors.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {formState.trusts.map((trust, index) => (
            <TrustCard
              key={index}
              trust={trust}
              onRemove={() => removeTrust(index)}
            />
          ))}
        </div>
      )}

      {/* Add Trust Dialog */}
      <Dialog open={isAddingTrust} onOpenChange={setIsAddingTrust}>
        <DialogTrigger asChild>
          <Button variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Create Trust
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Trust</DialogTitle>
            <DialogDescription>
              Configure trust provisions for beneficiaries
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Trust Type */}
            <div className="space-y-2">
              <Label>Trust Type</Label>
              <Select
                value={newTrust.type}
                onValueChange={(value: TrustData["type"]) => {
                  setNewTrust({
                    ...newTrust,
                    type: value,
                    isHensonTrust: value === "SPECIAL_NEEDS",
                    mandatoryIncome: value === "SPOUSAL",
                    distributionAge: value === "MINOR_CHILD" ? 25 : undefined,
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(TRUST_TYPE_INFO).map(([value, info]) => (
                    <SelectItem key={value} value={value}>
                      {info.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {newTrust.type && (
                <p className="text-sm text-muted-foreground">
                  {TRUST_TYPE_INFO[newTrust.type].description}
                </p>
              )}
            </div>

            {/* Trust Name */}
            <div className="space-y-2">
              <Label>Trust Name</Label>
              <Input
                value={newTrust.name || ""}
                onChange={(e) => setNewTrust({ ...newTrust, name: e.target.value })}
                placeholder="e.g., John Smith Minor's Trust"
              />
            </div>

            {/* Beneficiaries */}
            <div className="space-y-2">
              <Label>Trust Beneficiaries</Label>
              <Input
                value={newTrust.beneficiaryNames || ""}
                onChange={(e) => setNewTrust({ ...newTrust, beneficiaryNames: e.target.value })}
                placeholder="e.g., My minor children, or specific names"
              />
              <p className="text-xs text-muted-foreground">
                Enter the names or description of who will benefit from this trust
              </p>
            </div>

            {/* Trustee */}
            <div className="space-y-2">
              <Label>Trustee (if different from executor)</Label>
              <div className="flex items-center space-x-2 mb-2">
                <Checkbox
                  id="useFamilyMember"
                  checked={useFamilyMember}
                  onCheckedChange={(checked) => {
                    setUseFamilyMember(checked as boolean);
                    if (checked) {
                      setNewTrust({
                        ...newTrust,
                        trusteeFirstName: undefined,
                        trusteeLastName: undefined,
                      });
                    } else {
                      setNewTrust({
                        ...newTrust,
                        trusteeFamilyMemberId: undefined,
                      });
                    }
                  }}
                />
                <Label htmlFor="useFamilyMember" className="font-normal">
                  Select from family members
                </Label>
              </div>

              {useFamilyMember && livingFamilyMembers.length > 0 ? (
                <Select
                  value={newTrust.trusteeFamilyMemberId || "EXECUTOR"}
                  onValueChange={(value) =>
                    setNewTrust({
                      ...newTrust,
                      trusteeFamilyMemberId: value === "EXECUTOR" ? undefined : value,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EXECUTOR">Same as Executor</SelectItem>
                    {livingFamilyMembers.map((member) => (
                      <SelectItem key={member.id} value={member.id}>
                        {member.firstName} {member.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    value={newTrust.trusteeFirstName || ""}
                    onChange={(e) =>
                      setNewTrust({ ...newTrust, trusteeFirstName: e.target.value })
                    }
                    placeholder="First name"
                  />
                  <Input
                    value={newTrust.trusteeLastName || ""}
                    onChange={(e) =>
                      setNewTrust({ ...newTrust, trusteeLastName: e.target.value })
                    }
                    placeholder="Last name"
                  />
                </div>
              )}
            </div>

            {/* Distribution Age (for minor trusts) */}
            {(newTrust.type === "MINOR_CHILD" || newTrust.type === "SPENDTHRIFT") && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Distribution Age</Label>
                  <Select
                    value={String(newTrust.distributionAge || 25)}
                    onValueChange={(value) =>
                      setNewTrust({ ...newTrust, distributionAge: parseInt(value) })
                    }
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="18">18</SelectItem>
                      <SelectItem value="21">21</SelectItem>
                      <SelectItem value="25">25</SelectItem>
                      <SelectItem value="30">30</SelectItem>
                      <SelectItem value="35">35</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground">
                    Age at which beneficiary receives the trust assets outright
                  </p>
                </div>

                {/* Staggered Distribution */}
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="staggeredDistribution"
                    checked={newTrust.staggeredDistribution}
                    onCheckedChange={(checked) =>
                      setNewTrust({ ...newTrust, staggeredDistribution: checked as boolean })
                    }
                  />
                  <Label htmlFor="staggeredDistribution" className="font-normal">
                    Use staggered distribution (portions at multiple ages)
                  </Label>
                </div>

                {newTrust.staggeredDistribution && (
                  <div className="space-y-2">
                    <Label>Staggered Terms</Label>
                    <Textarea
                      value={newTrust.staggeredTerms || ""}
                      onChange={(e) =>
                        setNewTrust({ ...newTrust, staggeredTerms: e.target.value })
                      }
                      placeholder="e.g., 1/3 at age 21, 1/2 of balance at 25, remainder at 30"
                      rows={2}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Special Needs (Henson) Trust Options */}
            {newTrust.type === "SPECIAL_NEEDS" && (
              <Alert>
                <Heart className="h-4 w-4" />
                <AlertDescription>
                  <strong>Henson Trust:</strong> This trust gives the trustee absolute discretion
                  to ensure the beneficiary remains eligible for government disability benefits
                  like ODSP, OAS, and GIS. The beneficiary has no right to demand distributions.
                </AlertDescription>
              </Alert>
            )}

            {/* Spousal Trust Options */}
            {newTrust.type === "SPOUSAL" && (
              <Alert>
                <Heart className="h-4 w-4" />
                <AlertDescription>
                  <strong>Qualifying Spousal Trust:</strong> All income must be paid to the
                  spouse at least annually. Capital may be encroached at the trustee&apos;s
                  discretion. On spouse&apos;s death, capital passes to remainder beneficiaries.
                </AlertDescription>
              </Alert>
            )}

            {/* Income and Capital Distribution */}
            <Accordion type="single" collapsible>
              <AccordionItem value="distribution">
                <AccordionTrigger>Distribution Terms</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4 pt-2">
                    <div className="space-y-2">
                      <Label>Income Distribution</Label>
                      <Select
                        value={newTrust.incomeDistribution}
                        onValueChange={(value: "MANDATORY" | "DISCRETIONARY") =>
                          setNewTrust({ ...newTrust, incomeDistribution: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="MANDATORY">
                            Mandatory (all income distributed)
                          </SelectItem>
                          <SelectItem value="DISCRETIONARY">
                            Discretionary (trustee decides)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="discretionaryCapital"
                        checked={newTrust.discretionaryCapital}
                        onCheckedChange={(checked) =>
                          setNewTrust({ ...newTrust, discretionaryCapital: checked as boolean })
                        }
                      />
                      <Label htmlFor="discretionaryCapital" className="font-normal">
                        Capital encroachment at trustee&apos;s discretion
                      </Label>
                    </div>

                    <div className="space-y-2">
                      <Label>Capital Encroachment Terms (Optional)</Label>
                      <Textarea
                        value={newTrust.capitalEncroachment || ""}
                        onChange={(e) =>
                          setNewTrust({ ...newTrust, capitalEncroachment: e.target.value })
                        }
                        placeholder="e.g., For education, medical emergencies, first home purchase..."
                        rows={2}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Remainder Beneficiaries</Label>
                      <Input
                        value={newTrust.remainderBeneficiaries || ""}
                        onChange={(e) =>
                          setNewTrust({ ...newTrust, remainderBeneficiaries: e.target.value })
                        }
                        placeholder="Who receives the remainder when the trust terminates"
                      />
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="purpose">
                <AccordionTrigger>Trust Purpose & Notes</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4 pt-2">
                    <div className="space-y-2">
                      <Label>Trust Purpose</Label>
                      <Textarea
                        value={newTrust.trustPurpose || ""}
                        onChange={(e) =>
                          setNewTrust({ ...newTrust, trustPurpose: e.target.value })
                        }
                        placeholder="Specific purpose or restrictions on the trust..."
                        rows={2}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Additional Notes</Label>
                      <Textarea
                        value={newTrust.notes || ""}
                        onChange={(e) => setNewTrust({ ...newTrust, notes: e.target.value })}
                        placeholder="Any additional instructions or notes..."
                        rows={2}
                      />
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddingTrust(false)}>
              Cancel
            </Button>
            <Button
              onClick={addTrust}
              disabled={!newTrust.name || !newTrust.beneficiaryNames}
            >
              Create Trust
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Trust Card Component
function TrustCard({
  trust,
  onRemove,
}: {
  trust: TrustData;
  onRemove: () => void;
}) {
  const typeInfo = TRUST_TYPE_INFO[trust.type];

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="bg-muted p-2 rounded-full mt-1">
              {typeInfo?.icon || <Shield className="h-4 w-4" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">{trust.name}</span>
                <Badge variant="outline">{typeInfo?.label || trust.type}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Beneficiaries: {trust.beneficiaryNames}
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                {trust.distributionAge && (
                  <Badge variant="secondary" className="text-xs">
                    Distributes at age {trust.distributionAge}
                  </Badge>
                )}
                {trust.isHensonTrust && (
                  <Badge variant="secondary" className="text-xs">
                    Henson Trust
                  </Badge>
                )}
                {trust.staggeredDistribution && (
                  <Badge variant="secondary" className="text-xs">
                    Staggered
                  </Badge>
                )}
                {trust.incomeDistribution === "MANDATORY" && (
                  <Badge variant="secondary" className="text-xs">
                    Mandatory Income
                  </Badge>
                )}
              </div>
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
