"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { User, Users, Briefcase } from "lucide-react";
import type { WillFormState, ClientOption } from "../will-wizard";

interface ClientSelectStepProps {
  clients: ClientOption[];
  formState: WillFormState;
  updateFormState: (updates: Partial<WillFormState>) => void;
}

export function ClientSelectStep({
  clients,
  formState,
  updateFormState,
}: ClientSelectStepProps) {
  const handleClientSelect = (clientId: string) => {
    const client = clients.find((c) => c.id === clientId);
    updateFormState({
      clientId,
      province: client?.province || "ONTARIO",
      // Reset form state when client changes
      capacityConfirmed: false,
      executors: [],
      beneficiaries: [],
      gifts: [],
      guardians: [],
      trusts: [],
      residuaryShares: [],
    });
  };

  const selectedClient = clients.find((c) => c.id === formState.clientId);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-2">Select Client</h3>
        <p className="text-sm text-muted-foreground">
          Choose the client for whom you&apos;re creating this will.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="client">Client</Label>
        <Select value={formState.clientId} onValueChange={handleClientSelect}>
          <SelectTrigger>
            <SelectValue placeholder="Select a client..." />
          </SelectTrigger>
          <SelectContent>
            {clients.length === 0 ? (
              <SelectItem value="none" disabled>
                No clients available
              </SelectItem>
            ) : (
              clients.map((client) => (
                <SelectItem key={client.id} value={client.id}>
                  {client.firstName} {client.lastName}
                  {client.fileNumber && ` (${client.fileNumber})`}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      </div>

      {/* Client Summary Card */}
      {selectedClient && (
        <Card className="bg-muted">
          <CardContent className="p-4">
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-primary/10 p-3 rounded-full">
                <User className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-medium text-lg">
                  {selectedClient.firstName} {selectedClient.middleName} {selectedClient.lastName}
                </p>
                <div className="flex gap-2 mt-1">
                  <Badge variant="outline">{selectedClient.maritalStatus}</Badge>
                  <Badge variant="secondary">{selectedClient.province}</Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>
                  {selectedClient.familyMembers.filter(m => !m.isDeceased).length} family members
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                <span>{selectedClient.assets.length} assets</span>
              </div>
              {selectedClient.fileNumber && (
                <div className="text-muted-foreground">
                  File: {selectedClient.fileNumber}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {clients.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="text-center py-8">
            <User className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-2">
              No clients available
            </p>
            <p className="text-sm text-muted-foreground">
              You need to create a client first before creating a will.{" "}
              <a href="/dashboard/clients/new" className="text-primary hover:underline">
                Add a client
              </a>
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
