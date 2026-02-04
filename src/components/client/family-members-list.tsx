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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Trash2, Edit } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { PROVINCE_NAMES } from "@/types";
import type { FamilyMember } from "@prisma/client";

const relationshipOptions = [
  { value: "SPOUSE", label: "Spouse" },
  { value: "CHILD", label: "Child" },
  { value: "PARENT", label: "Parent" },
  { value: "SIBLING", label: "Sibling" },
  { value: "GRANDCHILD", label: "Grandchild" },
  { value: "GRANDPARENT", label: "Grandparent" },
  { value: "NIECE_NEPHEW", label: "Niece/Nephew" },
  { value: "AUNT_UNCLE", label: "Aunt/Uncle" },
  { value: "COUSIN", label: "Cousin" },
  { value: "FRIEND", label: "Friend" },
  { value: "OTHER", label: "Other" },
];

interface FamilyMembersListProps {
  clientId: string;
  familyMembers: FamilyMember[];
}

export function FamilyMembersList({
  clientId,
  familyMembers,
}: FamilyMembersListProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    relationship: "SPOUSE",
    dateOfBirth: "",
    email: "",
    phone: "",
    isDeceased: false,
  });
  const router = useRouter();
  const { toast } = useToast();

  const resetForm = () => {
    setFormData({
      firstName: "",
      lastName: "",
      relationship: "SPOUSE",
      dateOfBirth: "",
      email: "",
      phone: "",
      isDeceased: false,
    });
    setEditingMember(null);
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      resetForm();
    }
  };

  const handleEdit = (member: FamilyMember) => {
    setEditingMember(member);
    setFormData({
      firstName: member.firstName,
      lastName: member.lastName,
      relationship: member.relationship,
      dateOfBirth: member.dateOfBirth
        ? new Date(member.dateOfBirth).toISOString().split("T")[0]
        : "",
      email: member.email || "",
      phone: member.phone || "",
      isDeceased: member.isDeceased,
    });
    setIsOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const url = editingMember
        ? `/api/clients/${clientId}/family/${editingMember.id}`
        : `/api/clients/${clientId}/family`;

      const response = await fetch(url, {
        method: editingMember ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          dateOfBirth: formData.dateOfBirth
            ? new Date(formData.dateOfBirth)
            : null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save family member");
      }

      toast({
        title: "Success",
        description: editingMember
          ? "Family member updated"
          : "Family member added",
      });

      setIsOpen(false);
      resetForm();
      router.refresh();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save family member",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (memberId: string) => {
    if (!confirm("Are you sure you want to remove this family member?")) {
      return;
    }

    try {
      const response = await fetch(
        `/api/clients/${clientId}/family/${memberId}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Failed to delete family member");
      }

      toast({
        title: "Success",
        description: "Family member removed",
      });

      router.refresh();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete family member",
        variant: "destructive",
      });
    }
  };

  const getRelationshipLabel = (value: string) =>
    relationshipOptions.find((r) => r.value === value)?.label || value;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Family Members</CardTitle>
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Member
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>
                  {editingMember ? "Edit Family Member" : "Add Family Member"}
                </DialogTitle>
                <DialogDescription>
                  Enter the family member&apos;s information
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) =>
                        setFormData({ ...formData, firstName: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) =>
                        setFormData({ ...formData, lastName: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="relationship">Relationship</Label>
                  <Select
                    value={formData.relationship}
                    onValueChange={(value) =>
                      setFormData({ ...formData, relationship: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {relationshipOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Date of Birth</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) =>
                      setFormData({ ...formData, dateOfBirth: e.target.value })
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                    />
                  </div>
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
        {familyMembers.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No family members added yet
          </p>
        ) : (
          <div className="space-y-3">
            {familyMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium">
                      {member.firstName} {member.lastName}
                    </p>
                    {member.isDeceased && (
                      <Badge variant="secondary">Deceased</Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {getRelationshipLabel(member.relationship)}
                    {member.dateOfBirth &&
                      ` · Born ${formatDate(member.dateOfBirth)}`}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(member)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(member.id)}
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
