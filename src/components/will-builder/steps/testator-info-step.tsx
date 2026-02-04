"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PROVINCE_NAMES } from "@/types";
import { AlertCircle, User, MapPin, Calendar, Briefcase } from "lucide-react";
import type { WillFormState, ClientOption } from "../will-wizard";
import type { Province } from "@/types";

interface TestatorInfoStepProps {
  formState: WillFormState;
  updateFormState: (updates: Partial<WillFormState>) => void;
  client?: ClientOption | null;
}

const MARITAL_STATUS_LABELS: Record<string, string> = {
  SINGLE: "Single",
  MARRIED: "Married",
  COMMON_LAW: "Common Law",
  SEPARATED: "Separated",
  DIVORCED: "Divorced",
  WIDOWED: "Widowed",
};

export function TestatorInfoStep({
  formState,
  updateFormState,
  client,
}: TestatorInfoStepProps) {
  if (!client) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>No Client Selected</AlertTitle>
        <AlertDescription>
          Please go back and select a client first.
        </AlertDescription>
      </Alert>
    );
  }

  const formatDate = (date: Date | null | undefined) => {
    if (!date) return "Not specified";
    return new Date(date).toLocaleDateString("en-CA", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const calculateAge = (dob: Date | null | undefined) => {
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

  const fullName = [client.firstName, client.middleName, client.lastName]
    .filter(Boolean)
    .join(" ");

  const fullAddress = [client.address, client.city, client.province, client.postalCode]
    .filter(Boolean)
    .join(", ");

  const age = calculateAge(client.dateOfBirth);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-2">Testator Information</h3>
        <p className="text-sm text-muted-foreground">
          Confirm the testator&apos;s personal information and acknowledge capacity.
        </p>
      </div>

      {/* Testator Summary Card */}
      <div className="bg-muted p-6 rounded-lg space-y-4">
        <div className="flex items-start gap-4">
          <div className="bg-primary/10 p-3 rounded-full">
            <User className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <h4 className="text-xl font-semibold">{fullName}</h4>
            {client.aliases && (
              <p className="text-sm text-muted-foreground">
                Also known as: {client.aliases}
              </p>
            )}
            <div className="flex gap-2 mt-2">
              <Badge variant="outline">
                {MARITAL_STATUS_LABELS[client.maritalStatus] || client.maritalStatus}
              </Badge>
              {client.citizenship && (
                <Badge variant="secondary">{client.citizenship}</Badge>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>
              Born: {formatDate(client.dateOfBirth)}
              {age && ` (Age ${age})`}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span>{fullAddress || "Address not specified"}</span>
          </div>
          {client.occupation && (
            <div className="flex items-center gap-2 text-sm">
              <Briefcase className="h-4 w-4 text-muted-foreground" />
              <span>{client.occupation}</span>
            </div>
          )}
          {client.spouseName && (
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-muted-foreground" />
              <span>Spouse: {client.spouseName}</span>
            </div>
          )}
        </div>
      </div>

      {/* Will Type and Province */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">Will Type</Label>
          <Select
            value={formState.type}
            onValueChange={(value: "STANDARD" | "MIRROR" | "CODICIL") =>
              updateFormState({ type: value })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="STANDARD">Standard Will</SelectItem>
              <SelectItem value="MIRROR">Mirror Will</SelectItem>
              <SelectItem value="CODICIL">Codicil (Amendment)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="province">Province/Jurisdiction</Label>
          <Select
            value={formState.province}
            onValueChange={(value: Province) =>
              updateFormState({ province: value })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(PROVINCE_NAMES).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Revocation */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="revokesPriorWills"
            checked={formState.revokesPriorWills}
            onCheckedChange={(checked) =>
              updateFormState({ revokesPriorWills: checked as boolean })
            }
          />
          <Label htmlFor="revokesPriorWills" className="font-normal">
            This will revokes all prior wills and codicils
          </Label>
        </div>

        <div className="space-y-2">
          <Label htmlFor="commonDisasterDays">
            Survivorship Period (days)
          </Label>
          <Input
            id="commonDisasterDays"
            type="number"
            min="0"
            max="180"
            className="w-32"
            value={formState.commonDisasterDays}
            onChange={(e) =>
              updateFormState({ commonDisasterDays: parseInt(e.target.value) || 30 })
            }
          />
          <p className="text-sm text-muted-foreground">
            Number of days a beneficiary must survive the testator to inherit (typically 30 days)
          </p>
        </div>
      </div>

      {/* Capacity Declaration */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Capacity Declaration</AlertTitle>
        <AlertDescription className="mt-2">
          <p className="mb-4">
            By checking the box below, you confirm that:
          </p>
          <ul className="list-disc list-inside space-y-1 text-sm mb-4">
            <li>The testator is of sound mind and memory</li>
            <li>The testator understands the nature of making a will</li>
            <li>The testator knows the extent of their property</li>
            <li>The testator knows who would naturally be expected to benefit from their estate</li>
            <li>The testator is not acting under duress or undue influence</li>
          </ul>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="capacityConfirmed"
              checked={formState.capacityConfirmed}
              onCheckedChange={(checked) =>
                updateFormState({ capacityConfirmed: checked as boolean })
              }
            />
            <Label htmlFor="capacityConfirmed" className="font-medium">
              I confirm that the testator has testamentary capacity
            </Label>
          </div>
        </AlertDescription>
      </Alert>

      {!formState.capacityConfirmed && (
        <p className="text-sm text-amber-600">
          * You must confirm testator capacity to proceed
        </p>
      )}
    </div>
  );
}
