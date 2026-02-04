"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { Plus, Trash2, User, Baby, AlertCircle, Heart } from "lucide-react";
import type { WillFormState, GuardianData, FamilyMemberData } from "../will-wizard";

interface GuardianAppointmentStepProps {
  formState: WillFormState;
  updateFormState: (updates: Partial<WillFormState>) => void;
  familyMembers: FamilyMemberData[];
}

const GUARDIAN_TYPE_LABELS = {
  PRIMARY: "Primary Guardian",
  ALTERNATE: "Alternate Guardian",
};

export function GuardianAppointmentStep({
  formState,
  updateFormState,
  familyMembers,
}: GuardianAppointmentStepProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [newGuardian, setNewGuardian] = useState<Partial<GuardianData>>({
    type: "PRIMARY",
    guardianType: "PERSON",
    order: 1,
  });
  const [useExisting, setUseExisting] = useState(true);

  // Get living family members who could be guardians (adults)
  const eligibleGuardians = familyMembers.filter((m) => {
    if (m.isDeceased) return false;
    if (!m.dateOfBirth) return true; // Assume adult if no DOB
    const age = new Date().getFullYear() - new Date(m.dateOfBirth).getFullYear();
    return age >= 18;
  });

  // Get minor children who need guardians
  const minorChildren = familyMembers.filter((m) => {
    if (m.isDeceased) return false;
    if (m.relationship !== "CHILD" && m.relationship !== "STEPCHILD") return false;
    if (!m.dateOfBirth) return true; // Assume minor if no DOB for children
    const age = new Date().getFullYear() - new Date(m.dateOfBirth).getFullYear();
    return age < 18;
  });

  const addGuardian = () => {
    const guardian: GuardianData = {
      ...newGuardian as GuardianData,
      order: formState.guardians.filter(
        (g) => g.type === newGuardian.type && g.guardianType === newGuardian.guardianType
      ).length + 1,
    };

    updateFormState({
      guardians: [...formState.guardians, guardian],
    });

    setNewGuardian({
      type: "ALTERNATE",
      guardianType: "PERSON",
      order: 1,
    });
    setIsOpen(false);
  };

  const removeGuardian = (index: number) => {
    const updated = formState.guardians.filter((_, i) => i !== index);
    updateFormState({ guardians: updated });
  };

  const getGuardianName = (guardian: GuardianData) => {
    if (guardian.familyMemberId) {
      const member = familyMembers.find((m) => m.id === guardian.familyMemberId);
      return member ? `${member.firstName} ${member.lastName}` : "Unknown";
    }
    return `${guardian.firstName} ${guardian.lastName}`;
  };

  const personGuardians = formState.guardians.filter((g) => g.guardianType === "PERSON");
  const propertyGuardians = formState.guardians.filter((g) => g.guardianType === "PROPERTY");

  if (minorChildren.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-2">Guardian Appointment</h3>
          <p className="text-sm text-muted-foreground">
            Appoint guardians for minor children.
          </p>
        </div>

        <Alert>
          <Baby className="h-4 w-4" />
          <AlertTitle>No Minor Children</AlertTitle>
          <AlertDescription>
            The testator does not have any minor children recorded. Guardian appointment
            is typically only necessary when there are children under 18 years of age.
            You can skip this step or add guardians if needed for future planning.
          </AlertDescription>
        </Alert>

        <Button variant="outline" onClick={() => setIsOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Guardian Anyway
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-2">Guardian Appointment</h3>
        <p className="text-sm text-muted-foreground">
          Appoint guardians to care for minor children if both parents are deceased.
        </p>
      </div>

      {/* Minor Children Summary */}
      <Card className="bg-blue-50 dark:bg-blue-950">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <Baby className="h-5 w-5 text-blue-600" />
            <h4 className="font-medium">Minor Children ({minorChildren.length})</h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {minorChildren.map((child) => (
              <Badge key={child.id} variant="secondary">
                {child.firstName} {child.lastName}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>Important:</strong> Guardian appointments only take effect if both parents
          are deceased. The appointment is a recommendation to the court, which has final
          discretion in determining what is in the child&apos;s best interests.
        </AlertDescription>
      </Alert>

      {/* Guardian of the Person */}
      <div className="space-y-4">
        <h4 className="font-medium flex items-center gap-2">
          <User className="h-4 w-4" />
          Guardian of the Person
          <span className="text-sm font-normal text-muted-foreground">
            (who raises the children)
          </span>
        </h4>

        {personGuardians.length > 0 ? (
          <div className="space-y-2">
            {personGuardians.map((guardian, index) => (
              <GuardianCard
                key={index}
                guardian={guardian}
                onRemove={() =>
                  removeGuardian(formState.guardians.indexOf(guardian))
                }
              />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-6">
              <p className="text-muted-foreground">
                No guardian of the person appointed yet.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Guardian of Property (Optional) */}
      <div className="space-y-4">
        <h4 className="font-medium flex items-center gap-2">
          <Heart className="h-4 w-4" />
          Guardian of Property
          <span className="text-sm font-normal text-muted-foreground">
            (manages children&apos;s assets - optional, often same as trustee)
          </span>
        </h4>

        {propertyGuardians.length > 0 ? (
          <div className="space-y-2">
            {propertyGuardians.map((guardian, index) => (
              <GuardianCard
                key={index}
                guardian={guardian}
                onRemove={() =>
                  removeGuardian(formState.guardians.indexOf(guardian))
                }
              />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-6">
              <p className="text-muted-foreground text-sm">
                No separate guardian of property appointed. The estate trustee will
                typically manage assets held in trust for minor children.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Add Guardian Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Add Guardian
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Appoint Guardian</DialogTitle>
            <DialogDescription>
              Appoint a guardian to care for minor children
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Guardian Role</Label>
                <Select
                  value={newGuardian.type}
                  onValueChange={(value: "PRIMARY" | "ALTERNATE") =>
                    setNewGuardian({ ...newGuardian, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PRIMARY">Primary</SelectItem>
                    <SelectItem value="ALTERNATE">Alternate</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Guardian Type</Label>
                <Select
                  value={newGuardian.guardianType}
                  onValueChange={(value: "PERSON" | "PROPERTY") =>
                    setNewGuardian({ ...newGuardian, guardianType: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PERSON">Guardian of Person</SelectItem>
                    <SelectItem value="PROPERTY">Guardian of Property</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {eligibleGuardians.length > 0 && (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="useExisting"
                  checked={useExisting}
                  onCheckedChange={(checked) => {
                    setUseExisting(checked as boolean);
                    if (checked) {
                      setNewGuardian({
                        ...newGuardian,
                        firstName: undefined,
                        lastName: undefined,
                        relationship: undefined,
                      });
                    } else {
                      setNewGuardian({
                        ...newGuardian,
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

            {useExisting && eligibleGuardians.length > 0 ? (
              <div className="space-y-2">
                <Label>Family Member</Label>
                <Select
                  value={newGuardian.familyMemberId}
                  onValueChange={(value) =>
                    setNewGuardian({ ...newGuardian, familyMemberId: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select person..." />
                  </SelectTrigger>
                  <SelectContent>
                    {eligibleGuardians.map((member) => (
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
                      value={newGuardian.firstName || ""}
                      onChange={(e) =>
                        setNewGuardian({ ...newGuardian, firstName: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Last Name</Label>
                    <Input
                      value={newGuardian.lastName || ""}
                      onChange={(e) =>
                        setNewGuardian({ ...newGuardian, lastName: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Relationship</Label>
                  <Input
                    value={newGuardian.relationship || ""}
                    onChange={(e) =>
                      setNewGuardian({ ...newGuardian, relationship: e.target.value })
                    }
                    placeholder="e.g., Aunt, Uncle, Godparent"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>City</Label>
                    <Input
                      value={newGuardian.city || ""}
                      onChange={(e) =>
                        setNewGuardian({ ...newGuardian, city: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Province</Label>
                    <Input
                      value={newGuardian.province || ""}
                      onChange={(e) =>
                        setNewGuardian({ ...newGuardian, province: e.target.value })
                      }
                    />
                  </div>
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label>Guardian For (Children)</Label>
              <Input
                value={newGuardian.guardianFor || ""}
                onChange={(e) =>
                  setNewGuardian({ ...newGuardian, guardianFor: e.target.value })
                }
                placeholder="e.g., All my minor children, or specific names"
              />
              <p className="text-xs text-muted-foreground">
                Leave blank to apply to all minor children
              </p>
            </div>

            {/* Wishes for Upbringing */}
            <Accordion type="single" collapsible>
              <AccordionItem value="wishes">
                <AccordionTrigger>
                  Wishes for Upbringing (Optional)
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4 pt-2">
                    <p className="text-sm text-muted-foreground">
                      These wishes are advisory, not legally binding, but help guide the guardian.
                    </p>
                    <div className="space-y-2">
                      <Label>Religion/Faith</Label>
                      <Textarea
                        value={newGuardian.religionWishes || ""}
                        onChange={(e) =>
                          setNewGuardian({ ...newGuardian, religionWishes: e.target.value })
                        }
                        placeholder="e.g., Raise in the Catholic faith, attend religious education..."
                        rows={2}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Education</Label>
                      <Textarea
                        value={newGuardian.educationWishes || ""}
                        onChange={(e) =>
                          setNewGuardian({ ...newGuardian, educationWishes: e.target.value })
                        }
                        placeholder="e.g., Attend public school, pursue post-secondary education..."
                        rows={2}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Location</Label>
                      <Textarea
                        value={newGuardian.locationWishes || ""}
                        onChange={(e) =>
                          setNewGuardian({ ...newGuardian, locationWishes: e.target.value })
                        }
                        placeholder="e.g., Remain in Toronto area, maintain relationship with other family..."
                        rows={2}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Other Wishes</Label>
                      <Textarea
                        value={newGuardian.otherWishes || ""}
                        onChange={(e) =>
                          setNewGuardian({ ...newGuardian, otherWishes: e.target.value })
                        }
                        placeholder="Any other guidance for the guardian..."
                        rows={2}
                      />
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
              onClick={addGuardian}
              disabled={
                useExisting
                  ? !newGuardian.familyMemberId
                  : !newGuardian.firstName || !newGuardian.lastName
              }
            >
              Appoint Guardian
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Guardian Card Component
function GuardianCard({
  guardian,
  onRemove,
}: {
  guardian: GuardianData;
  onRemove: () => void;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-muted p-2 rounded-full">
              <User className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">
                  {guardian.familyMemberId
                    ? "Family Member"
                    : `${guardian.firstName} ${guardian.lastName}`}
                </span>
                <Badge variant="outline">
                  {GUARDIAN_TYPE_LABELS[guardian.type]}
                </Badge>
                <Badge variant="secondary">
                  {guardian.guardianType === "PERSON" ? "Person" : "Property"}
                </Badge>
              </div>
              {guardian.guardianFor && (
                <p className="text-sm text-muted-foreground">
                  For: {guardian.guardianFor}
                </p>
              )}
              {(guardian.religionWishes || guardian.educationWishes) && (
                <Badge variant="outline" className="mt-1 text-xs">
                  Wishes recorded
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
