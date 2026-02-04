"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Plus, Trash2, GripVertical, User, Building, AlertCircle } from "lucide-react";
import type { WillFormState, ExecutorData, FamilyMemberData, DEFAULT_EXECUTOR } from "../will-wizard";
import type { Province } from "@/types";

interface ExecutorAppointmentStepProps {
  formState: WillFormState;
  updateFormState: (updates: Partial<WillFormState>) => void;
  familyMembers: FamilyMemberData[];
  province: Province;
}

const EXECUTOR_TYPE_LABELS = {
  PRIMARY: "Primary",
  ALTERNATE: "Alternate",
  CO_EXECUTOR: "Co-Executor",
};

const COMPENSATION_LABELS = {
  STANDARD_TARIFF: "Standard Provincial Tariff",
  PERCENTAGE: "Specific Percentage",
  WAIVED: "Compensation Waived",
};

const getExecutorTerminology = (province: Province) => {
  switch (province) {
    case "ONTARIO":
      return { singular: "Estate Trustee", plural: "Estate Trustees" };
    case "QUEBEC":
      return { singular: "Liquidator", plural: "Liquidators" };
    default:
      return { singular: "Executor", plural: "Executors" };
  }
};

export function ExecutorAppointmentStep({
  formState,
  updateFormState,
  familyMembers,
  province,
}: ExecutorAppointmentStepProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [newExecutor, setNewExecutor] = useState<Partial<ExecutorData>>({
    type: "PRIMARY",
    order: 1,
    canActAlone: true,
    canDelegate: false,
    isCorporateTrustee: false,
    powerToSell: true,
    powerToInvest: true,
    powerToBorrow: false,
    powerToCarryOnBusiness: false,
    powerToMakeTaxElections: true,
    powerToDistributeInKind: true,
    powerToEmployAgents: true,
    digitalAssetAccess: true,
    jointDecisionMaking: false,
    compensationType: "STANDARD_TARIFF",
  });
  const [useExisting, setUseExisting] = useState(true);

  const terminology = getExecutorTerminology(province);
  const livingFamilyMembers = familyMembers.filter((m) => !m.isDeceased);

  const addExecutor = () => {
    const executor: ExecutorData = {
      ...newExecutor as ExecutorData,
      order: formState.executors.length + 1,
    };

    updateFormState({
      executors: [...formState.executors, executor],
    });

    // Reset for next executor
    setNewExecutor({
      type: formState.executors.length === 0 ? "PRIMARY" : "ALTERNATE",
      order: 1,
      canActAlone: true,
      canDelegate: false,
      isCorporateTrustee: false,
      powerToSell: true,
      powerToInvest: true,
      powerToBorrow: false,
      powerToCarryOnBusiness: false,
      powerToMakeTaxElections: true,
      powerToDistributeInKind: true,
      powerToEmployAgents: true,
      digitalAssetAccess: true,
      jointDecisionMaking: false,
      compensationType: "STANDARD_TARIFF",
    });
    setIsOpen(false);
  };

  const removeExecutor = (index: number) => {
    const updated = formState.executors.filter((_, i) => i !== index);
    updateFormState({
      executors: updated.map((e, i) => ({ ...e, order: i + 1 })),
    });
  };

  const getExecutorName = (executor: ExecutorData) => {
    if (executor.isCorporateTrustee) {
      return executor.corporateName || "Corporate Trustee";
    }
    if (executor.familyMemberId) {
      const member = familyMembers.find((m) => m.id === executor.familyMemberId);
      return member ? `${member.firstName} ${member.lastName}` : "Unknown";
    }
    return `${executor.firstName} ${executor.lastName}`;
  };

  const primaryExecutors = formState.executors.filter((e) => e.type === "PRIMARY");
  const alternateExecutors = formState.executors.filter((e) => e.type === "ALTERNATE");
  const coExecutors = formState.executors.filter((e) => e.type === "CO_EXECUTOR");

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-2">{terminology.singular} Appointment</h3>
        <p className="text-sm text-muted-foreground">
          Appoint {terminology.plural.toLowerCase()} to administer the estate. In {province === "ONTARIO" ? "Ontario" : province === "QUEBEC" ? "Quebec" : "this province"}, they are called &quot;{terminology.plural}&quot;.
        </p>
      </div>

      {formState.executors.length === 0 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            At least one {terminology.singular.toLowerCase()} must be appointed to proceed.
          </AlertDescription>
        </Alert>
      )}

      {/* Executor List by Type */}
      {primaryExecutors.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium">Primary {terminology.singular}</h4>
          {primaryExecutors.map((executor, index) => (
            <ExecutorCard
              key={index}
              executor={executor}
              terminology={terminology}
              onRemove={() => removeExecutor(formState.executors.indexOf(executor))}
            />
          ))}
        </div>
      )}

      {alternateExecutors.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium">Alternate {terminology.plural}</h4>
          {alternateExecutors.map((executor, index) => (
            <ExecutorCard
              key={index}
              executor={executor}
              terminology={terminology}
              onRemove={() => removeExecutor(formState.executors.indexOf(executor))}
            />
          ))}
        </div>
      )}

      {coExecutors.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium">Co-{terminology.plural}</h4>
          {coExecutors.map((executor, index) => (
            <ExecutorCard
              key={index}
              executor={executor}
              terminology={terminology}
              onRemove={() => removeExecutor(formState.executors.indexOf(executor))}
            />
          ))}
        </div>
      )}

      {/* Add Executor Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Add {terminology.singular}
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Appoint {terminology.singular}</DialogTitle>
            <DialogDescription>
              Appoint a person or institution to administer the estate
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Executor Type */}
            <div className="space-y-2">
              <Label>{terminology.singular} Type</Label>
              <Select
                value={newExecutor.type}
                onValueChange={(value: "PRIMARY" | "ALTERNATE" | "CO_EXECUTOR") =>
                  setNewExecutor({ ...newExecutor, type: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PRIMARY">Primary {terminology.singular}</SelectItem>
                  <SelectItem value="ALTERNATE">Alternate {terminology.singular}</SelectItem>
                  <SelectItem value="CO_EXECUTOR">Co-{terminology.singular}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Corporate vs Individual */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isCorporate"
                checked={newExecutor.isCorporateTrustee}
                onCheckedChange={(checked) =>
                  setNewExecutor({
                    ...newExecutor,
                    isCorporateTrustee: checked as boolean,
                    familyMemberId: undefined,
                    firstName: undefined,
                    lastName: undefined,
                  })
                }
              />
              <Label htmlFor="isCorporate" className="font-normal">
                Corporate/Institutional Trustee
              </Label>
            </div>

            {newExecutor.isCorporateTrustee ? (
              <div className="space-y-2">
                <Label>Trust Company Name</Label>
                <Input
                  value={newExecutor.corporateName || ""}
                  onChange={(e) =>
                    setNewExecutor({ ...newExecutor, corporateName: e.target.value })
                  }
                  placeholder="e.g., Royal Trust, BMO Trust Company"
                />
              </div>
            ) : (
              <>
                {livingFamilyMembers.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="useExisting"
                      checked={useExisting}
                      onCheckedChange={(checked) => {
                        setUseExisting(checked as boolean);
                        if (checked) {
                          setNewExecutor({
                            ...newExecutor,
                            firstName: undefined,
                            lastName: undefined,
                            relationship: undefined,
                          });
                        } else {
                          setNewExecutor({
                            ...newExecutor,
                            familyMemberId: undefined,
                          });
                        }
                      }}
                    />
                    <Label htmlFor="useExisting" className="font-normal">
                      Select from family members
                    </Label>
                  </div>
                )}

                {useExisting && livingFamilyMembers.length > 0 ? (
                  <div className="space-y-2">
                    <Label>Family Member</Label>
                    <Select
                      value={newExecutor.familyMemberId}
                      onValueChange={(value) =>
                        setNewExecutor({ ...newExecutor, familyMemberId: value })
                      }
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
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>First Name</Label>
                        <Input
                          value={newExecutor.firstName || ""}
                          onChange={(e) =>
                            setNewExecutor({ ...newExecutor, firstName: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Last Name</Label>
                        <Input
                          value={newExecutor.lastName || ""}
                          onChange={(e) =>
                            setNewExecutor({ ...newExecutor, lastName: e.target.value })
                          }
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Relationship</Label>
                      <Input
                        value={newExecutor.relationship || ""}
                        onChange={(e) =>
                          setNewExecutor({ ...newExecutor, relationship: e.target.value })
                        }
                        placeholder="e.g., Friend, Accountant, Lawyer"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Phone</Label>
                        <Input
                          value={newExecutor.phone || ""}
                          onChange={(e) =>
                            setNewExecutor({ ...newExecutor, phone: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Email</Label>
                        <Input
                          type="email"
                          value={newExecutor.email || ""}
                          onChange={(e) =>
                            setNewExecutor({ ...newExecutor, email: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  </>
                )}
              </>
            )}

            {/* Powers Accordion */}
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="powers">
                <AccordionTrigger>
                  {terminology.singular} Powers
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 pt-2">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="powerToSell"
                          checked={newExecutor.powerToSell}
                          onCheckedChange={(checked) =>
                            setNewExecutor({ ...newExecutor, powerToSell: checked as boolean })
                          }
                        />
                        <Label htmlFor="powerToSell" className="font-normal text-sm">
                          Power to sell assets
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="powerToInvest"
                          checked={newExecutor.powerToInvest}
                          onCheckedChange={(checked) =>
                            setNewExecutor({ ...newExecutor, powerToInvest: checked as boolean })
                          }
                        />
                        <Label htmlFor="powerToInvest" className="font-normal text-sm">
                          Investment powers
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="powerToBorrow"
                          checked={newExecutor.powerToBorrow}
                          onCheckedChange={(checked) =>
                            setNewExecutor({ ...newExecutor, powerToBorrow: checked as boolean })
                          }
                        />
                        <Label htmlFor="powerToBorrow" className="font-normal text-sm">
                          Power to borrow
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="powerToCarryOnBusiness"
                          checked={newExecutor.powerToCarryOnBusiness}
                          onCheckedChange={(checked) =>
                            setNewExecutor({ ...newExecutor, powerToCarryOnBusiness: checked as boolean })
                          }
                        />
                        <Label htmlFor="powerToCarryOnBusiness" className="font-normal text-sm">
                          Carry on business
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="powerToMakeTaxElections"
                          checked={newExecutor.powerToMakeTaxElections}
                          onCheckedChange={(checked) =>
                            setNewExecutor({ ...newExecutor, powerToMakeTaxElections: checked as boolean })
                          }
                        />
                        <Label htmlFor="powerToMakeTaxElections" className="font-normal text-sm">
                          Make tax elections
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="powerToDistributeInKind"
                          checked={newExecutor.powerToDistributeInKind}
                          onCheckedChange={(checked) =>
                            setNewExecutor({ ...newExecutor, powerToDistributeInKind: checked as boolean })
                          }
                        />
                        <Label htmlFor="powerToDistributeInKind" className="font-normal text-sm">
                          Distribute in kind
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="powerToEmployAgents"
                          checked={newExecutor.powerToEmployAgents}
                          onCheckedChange={(checked) =>
                            setNewExecutor({ ...newExecutor, powerToEmployAgents: checked as boolean })
                          }
                        />
                        <Label htmlFor="powerToEmployAgents" className="font-normal text-sm">
                          Employ agents
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="digitalAssetAccess"
                          checked={newExecutor.digitalAssetAccess}
                          onCheckedChange={(checked) =>
                            setNewExecutor({ ...newExecutor, digitalAssetAccess: checked as boolean })
                          }
                        />
                        <Label htmlFor="digitalAssetAccess" className="font-normal text-sm">
                          Digital asset access
                        </Label>
                      </div>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="compensation">
                <AccordionTrigger>Compensation</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4 pt-2">
                    <div className="space-y-2">
                      <Label>Compensation Type</Label>
                      <Select
                        value={newExecutor.compensationType || "STANDARD_TARIFF"}
                        onValueChange={(value: "STANDARD_TARIFF" | "PERCENTAGE" | "WAIVED") =>
                          setNewExecutor({ ...newExecutor, compensationType: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="STANDARD_TARIFF">
                            Standard Provincial Tariff
                          </SelectItem>
                          <SelectItem value="PERCENTAGE">Specific Percentage</SelectItem>
                          <SelectItem value="WAIVED">Compensation Waived</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {newExecutor.compensationType === "PERCENTAGE" && (
                      <div className="space-y-2">
                        <Label>Compensation Percentage (%)</Label>
                        <Input
                          type="number"
                          min="0"
                          max="100"
                          step="0.5"
                          value={newExecutor.compensationPercentage || ""}
                          onChange={(e) =>
                            setNewExecutor({
                              ...newExecutor,
                              compensationPercentage: parseFloat(e.target.value),
                            })
                          }
                        />
                      </div>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="acting">
                <AccordionTrigger>Acting Authority</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="canActAlone"
                        checked={newExecutor.canActAlone}
                        onCheckedChange={(checked) =>
                          setNewExecutor({ ...newExecutor, canActAlone: checked as boolean })
                        }
                      />
                      <Label htmlFor="canActAlone" className="font-normal">
                        Can act alone (without other {terminology.plural.toLowerCase()})
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="canDelegate"
                        checked={newExecutor.canDelegate}
                        onCheckedChange={(checked) =>
                          setNewExecutor({ ...newExecutor, canDelegate: checked as boolean })
                        }
                      />
                      <Label htmlFor="canDelegate" className="font-normal">
                        Can delegate duties
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="jointDecisionMaking"
                        checked={newExecutor.jointDecisionMaking}
                        onCheckedChange={(checked) =>
                          setNewExecutor({ ...newExecutor, jointDecisionMaking: checked as boolean })
                        }
                      />
                      <Label htmlFor="jointDecisionMaking" className="font-normal">
                        Requires joint decision-making (unanimous)
                      </Label>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={addExecutor}
              disabled={
                newExecutor.isCorporateTrustee
                  ? !newExecutor.corporateName
                  : useExisting
                  ? !newExecutor.familyMemberId
                  : !newExecutor.firstName || !newExecutor.lastName
              }
            >
              Appoint {terminology.singular}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Executor Card Component
function ExecutorCard({
  executor,
  terminology,
  onRemove,
}: {
  executor: ExecutorData;
  terminology: { singular: string; plural: string };
  onRemove: () => void;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-muted p-2 rounded-full">
              {executor.isCorporateTrustee ? (
                <Building className="h-4 w-4" />
              ) : (
                <User className="h-4 w-4" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">
                  {executor.isCorporateTrustee
                    ? executor.corporateName
                    : executor.familyMemberId
                    ? "Family Member"
                    : `${executor.firstName} ${executor.lastName}`}
                </span>
                <Badge variant="outline">
                  {EXECUTOR_TYPE_LABELS[executor.type]}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-1 mt-1">
                {executor.canActAlone && (
                  <Badge variant="secondary" className="text-xs">
                    Can act alone
                  </Badge>
                )}
                {executor.compensationType === "WAIVED" && (
                  <Badge variant="secondary" className="text-xs">
                    No compensation
                  </Badge>
                )}
                {executor.digitalAssetAccess && (
                  <Badge variant="secondary" className="text-xs">
                    Digital access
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
