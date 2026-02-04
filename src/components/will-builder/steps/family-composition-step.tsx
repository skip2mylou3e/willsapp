"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { Plus, User, Users, AlertCircle, Calendar } from "lucide-react";
import type { WillFormState, FamilyMemberData } from "../will-wizard";
import { useToast } from "@/components/ui/use-toast";

interface FamilyCompositionStepProps {
  formState: WillFormState;
  updateFormState: (updates: Partial<WillFormState>) => void;
  familyMembers: FamilyMemberData[];
  clientId: string;
}

const RELATIONSHIP_TYPES = [
  { value: "SPOUSE", label: "Spouse" },
  { value: "PARTNER", label: "Common-Law Partner" },
  { value: "CHILD", label: "Child" },
  { value: "STEPCHILD", label: "Step-child" },
  { value: "GRANDCHILD", label: "Grandchild" },
  { value: "PARENT", label: "Parent" },
  { value: "SIBLING", label: "Sibling" },
  { value: "NIECE_NEPHEW", label: "Niece/Nephew" },
  { value: "OTHER", label: "Other Relative" },
  { value: "FRIEND", label: "Friend" },
];

export function FamilyCompositionStep({
  formState,
  updateFormState,
  familyMembers,
  clientId,
}: FamilyCompositionStepProps) {
  const { toast } = useToast();
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [newMember, setNewMember] = useState({
    firstName: "",
    lastName: "",
    relationship: "",
    dateOfBirth: "",
    isDeceased: false,
  });

  const calculateAge = (dob: Date | string | null | undefined) => {
    if (!dob) return null;
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const isMinor = (dob: Date | string | null | undefined) => {
    const age = calculateAge(dob);
    return age !== null && age < 18;
  };

  const handleAddMember = async () => {
    try {
      const response = await fetch(`/api/clients/${clientId}/family`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newMember,
          dateOfBirth: newMember.dateOfBirth ? new Date(newMember.dateOfBirth) : null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add family member");
      }

      toast({
        title: "Success",
        description: "Family member added. The page will refresh to show the update.",
      });

      // Reset form and close dialog
      setNewMember({
        firstName: "",
        lastName: "",
        relationship: "",
        dateOfBirth: "",
        isDeceased: false,
      });
      setIsAddingMember(false);

      // Refresh to get updated data
      window.location.reload();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add family member",
        variant: "destructive",
      });
    }
  };

  // Group family members by relationship
  const spouse = familyMembers.find(
    (m) => (m.relationship === "SPOUSE" || m.relationship === "PARTNER") && !m.isDeceased
  );
  const children = familyMembers.filter(
    (m) => (m.relationship === "CHILD" || m.relationship === "STEPCHILD") && !m.isDeceased
  );
  const minorChildren = children.filter((c) => isMinor(c.dateOfBirth));
  const grandchildren = familyMembers.filter(
    (m) => m.relationship === "GRANDCHILD" && !m.isDeceased
  );
  const parents = familyMembers.filter(
    (m) => m.relationship === "PARENT" && !m.isDeceased
  );
  const siblings = familyMembers.filter(
    (m) => m.relationship === "SIBLING" && !m.isDeceased
  );
  const others = familyMembers.filter(
    (m) =>
      !["SPOUSE", "PARTNER", "CHILD", "STEPCHILD", "GRANDCHILD", "PARENT", "SIBLING"].includes(
        m.relationship
      ) && !m.isDeceased
  );
  const deceased = familyMembers.filter((m) => m.isDeceased);

  const renderMemberCard = (member: FamilyMemberData) => {
    const age = calculateAge(member.dateOfBirth);
    const minor = isMinor(member.dateOfBirth);

    return (
      <Card key={member.id} className={member.isDeceased ? "opacity-60" : ""}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-muted p-2 rounded-full">
                <User className="h-4 w-4" />
              </div>
              <div>
                <p className="font-medium">
                  {member.firstName} {member.lastName}
                </p>
                <p className="text-sm text-muted-foreground">
                  {member.relationship.replace("_", " ").toLowerCase()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {age !== null && (
                <Badge variant="outline">
                  {age} years
                </Badge>
              )}
              {minor && (
                <Badge variant="secondary">Minor</Badge>
              )}
              {member.isDeceased && (
                <Badge variant="destructive">Deceased</Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-2">Family Composition</h3>
        <p className="text-sm text-muted-foreground">
          Review the testator&apos;s family members who may be named in the will.
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-muted p-4 rounded-lg text-center">
          <Users className="h-5 w-5 mx-auto mb-2" />
          <p className="text-2xl font-bold">{familyMembers.filter(m => !m.isDeceased).length}</p>
          <p className="text-sm text-muted-foreground">Living Members</p>
        </div>
        <div className="bg-muted p-4 rounded-lg text-center">
          <User className="h-5 w-5 mx-auto mb-2" />
          <p className="text-2xl font-bold">{children.length}</p>
          <p className="text-sm text-muted-foreground">Children</p>
        </div>
        <div className="bg-muted p-4 rounded-lg text-center">
          <Calendar className="h-5 w-5 mx-auto mb-2" />
          <p className="text-2xl font-bold">{minorChildren.length}</p>
          <p className="text-sm text-muted-foreground">Minor Children</p>
        </div>
        <div className="bg-muted p-4 rounded-lg text-center">
          <AlertCircle className="h-5 w-5 mx-auto mb-2" />
          <p className="text-2xl font-bold">{deceased.length}</p>
          <p className="text-sm text-muted-foreground">Deceased</p>
        </div>
      </div>

      {minorChildren.length > 0 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            The testator has {minorChildren.length} minor child{minorChildren.length > 1 ? "ren" : ""}.
            You will be prompted to appoint a guardian in a later step.
          </AlertDescription>
        </Alert>
      )}

      {/* Spouse/Partner */}
      {spouse && (
        <div className="space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <Badge>Spouse/Partner</Badge>
          </h4>
          {renderMemberCard(spouse)}
        </div>
      )}

      {/* Children */}
      {children.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium">Children ({children.length})</h4>
          <div className="space-y-2">
            {children.map(renderMemberCard)}
          </div>
        </div>
      )}

      {/* Grandchildren */}
      {grandchildren.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium">Grandchildren ({grandchildren.length})</h4>
          <div className="space-y-2">
            {grandchildren.map(renderMemberCard)}
          </div>
        </div>
      )}

      {/* Parents */}
      {parents.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium">Parents ({parents.length})</h4>
          <div className="space-y-2">
            {parents.map(renderMemberCard)}
          </div>
        </div>
      )}

      {/* Siblings */}
      {siblings.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium">Siblings ({siblings.length})</h4>
          <div className="space-y-2">
            {siblings.map(renderMemberCard)}
          </div>
        </div>
      )}

      {/* Others */}
      {others.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium">Other Relations ({others.length})</h4>
          <div className="space-y-2">
            {others.map(renderMemberCard)}
          </div>
        </div>
      )}

      {/* Deceased Members */}
      {deceased.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium text-muted-foreground">
            Deceased Family Members ({deceased.length})
          </h4>
          <div className="space-y-2">
            {deceased.map(renderMemberCard)}
          </div>
        </div>
      )}

      {familyMembers.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <Users className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">
              No family members have been added to this client&apos;s profile.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Add Family Member Dialog */}
      <Dialog open={isAddingMember} onOpenChange={setIsAddingMember}>
        <DialogTrigger asChild>
          <Button variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Add Family Member
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Family Member</DialogTitle>
            <DialogDescription>
              Add a new family member to the client&apos;s profile
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>First Name</Label>
                <Input
                  value={newMember.firstName}
                  onChange={(e) =>
                    setNewMember({ ...newMember, firstName: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Last Name</Label>
                <Input
                  value={newMember.lastName}
                  onChange={(e) =>
                    setNewMember({ ...newMember, lastName: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Relationship</Label>
              <Select
                value={newMember.relationship}
                onValueChange={(value) =>
                  setNewMember({ ...newMember, relationship: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select relationship..." />
                </SelectTrigger>
                <SelectContent>
                  {RELATIONSHIP_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Date of Birth</Label>
              <Input
                type="date"
                value={newMember.dateOfBirth}
                onChange={(e) =>
                  setNewMember({ ...newMember, dateOfBirth: e.target.value })
                }
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="isDeceased"
                checked={newMember.isDeceased}
                onCheckedChange={(checked) =>
                  setNewMember({ ...newMember, isDeceased: checked as boolean })
                }
              />
              <Label htmlFor="isDeceased" className="font-normal">
                Deceased
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddingMember(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleAddMember}
              disabled={!newMember.firstName || !newMember.lastName || !newMember.relationship}
            >
              Add Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
