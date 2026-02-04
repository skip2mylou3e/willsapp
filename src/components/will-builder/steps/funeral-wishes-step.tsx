"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Heart } from "lucide-react";
import type { WillFormState } from "../will-wizard";

interface FuneralWishesStepProps {
  formState: WillFormState;
  updateFormState: (updates: Partial<WillFormState>) => void;
}

export function FuneralWishesStep({
  formState,
  updateFormState,
}: FuneralWishesStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-2">Funeral & Burial Wishes</h3>
        <p className="text-sm text-muted-foreground">
          Record the testator&apos;s wishes regarding funeral arrangements, burial or cremation,
          and organ donation. These wishes are advisory, not legally binding.
        </p>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Important Note</AlertTitle>
        <AlertDescription>
          Funeral and burial wishes expressed in a will are generally not legally binding on
          the executor or family. They serve as guidance and an expression of the testator&apos;s
          preferences. For binding arrangements, consider pre-paid funeral plans.
        </AlertDescription>
      </Alert>

      {/* Burial Preference */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Disposition of Remains</CardTitle>
          <CardDescription>
            Specify preference for burial, cremation, or body donation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Preference</Label>
            <Select
              value={formState.burialPreference}
              onValueChange={(value: "BURIAL" | "CREMATION" | "DONATION" | "") =>
                updateFormState({ burialPreference: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select preference..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BURIAL">Traditional Burial</SelectItem>
                <SelectItem value="CREMATION">Cremation</SelectItem>
                <SelectItem value="DONATION">Body Donation for Medical Research</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formState.burialPreference === "BURIAL" && (
            <div className="space-y-2">
              <Label>Burial Location</Label>
              <Input
                value={formState.burialLocation}
                onChange={(e) =>
                  updateFormState({ burialLocation: e.target.value })
                }
                placeholder="e.g., Mount Pleasant Cemetery, Toronto"
              />
              <p className="text-xs text-muted-foreground">
                Specify cemetery name and location, or family plot information
              </p>
            </div>
          )}

          {formState.burialPreference === "CREMATION" && (
            <div className="space-y-2">
              <Label>Ashes Disposition</Label>
              <Textarea
                value={formState.burialLocation}
                onChange={(e) =>
                  updateFormState({ burialLocation: e.target.value })
                }
                placeholder="e.g., Scatter at [location], inter at [cemetery], divide among family members, keep in an urn at home..."
                rows={3}
              />
            </div>
          )}

          {formState.burialPreference === "DONATION" && (
            <div className="space-y-2">
              <Label>Donation Details</Label>
              <Textarea
                value={formState.burialLocation}
                onChange={(e) =>
                  updateFormState({ burialLocation: e.target.value })
                }
                placeholder="e.g., Donate to University of Toronto Faculty of Medicine. After use, cremate remains and return to family..."
                rows={3}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Memorial Service */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Memorial Service</CardTitle>
          <CardDescription>
            Wishes for funeral or memorial service
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Memorial Wishes</Label>
            <Textarea
              value={formState.memorialWishes}
              onChange={(e) =>
                updateFormState({ memorialWishes: e.target.value })
              }
              placeholder="Describe wishes for the funeral or memorial service, such as:
- Type of service (religious, secular, celebration of life)
- Location (church, funeral home, outdoors)
- Music preferences
- Readings or speakers
- Dress code
- Donations in lieu of flowers"
              rows={6}
            />
          </div>
        </CardContent>
      </Card>

      {/* Organ Donation */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Heart className="h-4 w-4 text-red-500" />
            Organ Donation
          </CardTitle>
          <CardDescription>
            Record organ donation registration status
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="organDonation"
              checked={formState.organDonation}
              onCheckedChange={(checked) =>
                updateFormState({ organDonation: checked as boolean })
              }
            />
            <Label htmlFor="organDonation" className="font-normal">
              Registered as an organ donor
            </Label>
          </div>

          {formState.organDonation && (
            <Alert className="bg-green-50 dark:bg-green-950">
              <Heart className="h-4 w-4 text-green-600" />
              <AlertDescription>
                <strong>Thank you for being an organ donor.</strong> Make sure your decision
                is registered with your provincial registry (e.g., Trillium Gift of Life Network
                in Ontario) and that your family is aware of your wishes.
              </AlertDescription>
            </Alert>
          )}

          <p className="text-sm text-muted-foreground">
            Note: Organ donation decisions are typically made at the time of death and are
            separate from will instructions. Registration with a provincial donor registry
            is recommended.
          </p>
        </CardContent>
      </Card>

      {/* Additional Funeral Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Additional Funeral Instructions</CardTitle>
          <CardDescription>
            Any other wishes or instructions regarding funeral arrangements
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={formState.funeralInstructions}
            onChange={(e) =>
              updateFormState({ funeralInstructions: e.target.value })
            }
            placeholder="Additional instructions such as:
- Pre-paid funeral arrangements
- Specific funeral home preferences
- Pallbearers
- Flowers or charitable donations
- Wake or reception wishes
- Publication of obituary"
            rows={6}
          />
        </CardContent>
      </Card>
    </div>
  );
}
