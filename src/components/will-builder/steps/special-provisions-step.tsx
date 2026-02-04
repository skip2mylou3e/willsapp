"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { AlertCircle, Shield, Laptop, Building, Dog, FileText } from "lucide-react";
import type { WillFormState } from "../will-wizard";

interface SpecialProvisionsStepProps {
  formState: WillFormState;
  updateFormState: (updates: Partial<WillFormState>) => void;
}

export function SpecialProvisionsStep({
  formState,
  updateFormState,
}: SpecialProvisionsStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-2">Special Provisions</h3>
        <p className="text-sm text-muted-foreground">
          Add optional special clauses and provisions to the will. These are common provisions
          that may apply to the testator&apos;s situation.
        </p>
      </div>

      <Accordion type="multiple" className="w-full">
        {/* Debt Payment */}
        <AccordionItem value="debt">
          <AccordionTrigger>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Debt Payment Instructions
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <Card>
              <CardContent className="pt-4 space-y-4">
                <p className="text-sm text-muted-foreground">
                  Specify how debts, funeral expenses, and estate administration costs should be paid.
                  Leave blank to use the standard clause.
                </p>
                <div className="space-y-2">
                  <Label>Custom Debt Payment Instructions</Label>
                  <Textarea
                    value={formState.debtPaymentClause}
                    onChange={(e) =>
                      updateFormState({ debtPaymentClause: e.target.value })
                    }
                    placeholder="I direct my Trustee to pay out of my general estate my legally enforceable debts, funeral and testamentary expenses..."
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>
          </AccordionContent>
        </AccordionItem>

        {/* No Contest Clause */}
        <AccordionItem value="nocontest">
          <AccordionTrigger>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              No-Contest (In Terrorem) Clause
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <Card>
              <CardContent className="pt-4 space-y-4">
                <p className="text-sm text-muted-foreground">
                  A no-contest clause disinherits any beneficiary who challenges the will.
                  Note: Enforceability varies by province and courts may not enforce this
                  if a challenge is brought in good faith.
                </p>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="noContestClause"
                    checked={formState.noContestClause}
                    onCheckedChange={(checked) =>
                      updateFormState({ noContestClause: checked as boolean })
                    }
                  />
                  <Label htmlFor="noContestClause" className="font-normal">
                    Include no-contest (in terrorem) clause
                  </Label>
                </div>
                {formState.noContestClause && (
                  <div className="bg-amber-50 dark:bg-amber-950 p-3 rounded text-sm">
                    <AlertCircle className="h-4 w-4 inline mr-2" />
                    Any beneficiary who contests this will shall forfeit their share.
                  </div>
                )}
              </CardContent>
            </Card>
          </AccordionContent>
        </AccordionItem>

        {/* Digital Assets */}
        <AccordionItem value="digital">
          <AccordionTrigger>
            <div className="flex items-center gap-2">
              <Laptop className="h-4 w-4" />
              Digital Assets
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <Card>
              <CardContent className="pt-4 space-y-4">
                <p className="text-sm text-muted-foreground">
                  Provide instructions for handling digital assets including email accounts,
                  social media, cryptocurrency, online banking, and digital files.
                </p>
                <div className="space-y-2">
                  <Label>Digital Assets Instructions</Label>
                  <Textarea
                    value={formState.digitalAssetsClause}
                    onChange={(e) =>
                      updateFormState({ digitalAssetsClause: e.target.value })
                    }
                    placeholder="I grant my Trustee full power to access, manage, and distribute my digital assets including:
- Email accounts (passwords stored in [location])
- Social media accounts (to be memorialized/deleted)
- Cryptocurrency wallets (private keys stored in [location])
- Online accounts and subscriptions"
                    rows={6}
                  />
                </div>
              </CardContent>
            </Card>
          </AccordionContent>
        </AccordionItem>

        {/* Tax Elections */}
        <AccordionItem value="tax">
          <AccordionTrigger>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Tax Elections
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <Card>
              <CardContent className="pt-4 space-y-4">
                <p className="text-sm text-muted-foreground">
                  Provide guidance on tax elections the executor should consider, such as
                  spousal rollovers, capital gains elections, or RRSP/RRIF rollovers.
                </p>
                <div className="space-y-2">
                  <Label>Tax Election Preferences</Label>
                  <Textarea
                    value={formState.taxElectionsClause}
                    onChange={(e) =>
                      updateFormState({ taxElectionsClause: e.target.value })
                    }
                    placeholder="My Trustee may make any elections under the Income Tax Act (Canada) as my Trustee considers advisable to minimize taxes..."
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>
          </AccordionContent>
        </AccordionItem>

        {/* Business Succession */}
        <AccordionItem value="business">
          <AccordionTrigger>
            <div className="flex items-center gap-2">
              <Building className="h-4 w-4" />
              Business Succession
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <Card>
              <CardContent className="pt-4 space-y-4">
                <p className="text-sm text-muted-foreground">
                  If the testator owns a business interest, provide instructions for
                  succession, continuation, or sale of the business.
                </p>
                <div className="space-y-2">
                  <Label>Business Succession Instructions</Label>
                  <Textarea
                    value={formState.businessSuccession}
                    onChange={(e) =>
                      updateFormState({ businessSuccession: e.target.value })
                    }
                    placeholder="If at my death I hold an interest in [Business Name]:
- My Trustee may continue the business for up to [X] months
- Offer first right of purchase to [Partner Name]
- If not sold within [X] months, liquidate the business..."
                    rows={6}
                  />
                </div>
              </CardContent>
            </Card>
          </AccordionContent>
        </AccordionItem>

        {/* Pet Provisions */}
        <AccordionItem value="pets">
          <AccordionTrigger>
            <div className="flex items-center gap-2">
              <Dog className="h-4 w-4" />
              Pet Provisions
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <Card>
              <CardContent className="pt-4 space-y-4">
                <p className="text-sm text-muted-foreground">
                  Provide for the care of pets after the testator&apos;s death, including
                  naming a caretaker and setting aside funds for pet care.
                </p>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Pet Description</Label>
                    <Textarea
                      value={formState.petProvisions}
                      onChange={(e) =>
                        updateFormState({ petProvisions: e.target.value })
                      }
                      placeholder="I have the following pets:
- [Pet Name], a [breed/type]
- [Pet Name], a [breed/type]"
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Pet Caretaker</Label>
                      <Input
                        value={formState.petCaretaker}
                        onChange={(e) =>
                          updateFormState({ petCaretaker: e.target.value })
                        }
                        placeholder="Name of person to care for pets"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Pet Care Fund ($)</Label>
                      <Input
                        type="number"
                        value={formState.petCareFund || ""}
                        onChange={(e) =>
                          updateFormState({
                            petCareFund: parseFloat(e.target.value) || 0,
                          })
                        }
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Additional Notes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Additional Notes</CardTitle>
          <CardDescription>
            Any other instructions or notes for the will
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={formState.notes}
            onChange={(e) => updateFormState({ notes: e.target.value })}
            placeholder="Additional instructions, explanations, or notes..."
            rows={4}
          />
        </CardContent>
      </Card>
    </div>
  );
}
