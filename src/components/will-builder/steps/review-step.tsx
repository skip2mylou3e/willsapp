"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  CheckCircle2,
  AlertCircle,
  User,
  Users,
  Briefcase,
  Gift,
  PieChart,
  Shield,
  FileText,
  Heart,
} from "lucide-react";
import type { WillFormState, ClientOption } from "../will-wizard";
import type { Province } from "@/types";

interface ReviewStepProps {
  formState: WillFormState;
  client?: ClientOption | null;
  province: Province;
}

const PROVINCE_NAMES: Record<string, string> = {
  ONTARIO: "Ontario",
  BRITISH_COLUMBIA: "British Columbia",
  ALBERTA: "Alberta",
  QUEBEC: "Quebec",
  MANITOBA: "Manitoba",
  SASKATCHEWAN: "Saskatchewan",
  NOVA_SCOTIA: "Nova Scotia",
  NEW_BRUNSWICK: "New Brunswick",
  NEWFOUNDLAND: "Newfoundland and Labrador",
  PEI: "Prince Edward Island",
  YUKON: "Yukon",
  NORTHWEST_TERRITORIES: "Northwest Territories",
  NUNAVUT: "Nunavut",
};

const getExecutorTerminology = (province: Province) => {
  switch (province) {
    case "ONTARIO":
      return "Estate Trustee";
    case "QUEBEC":
      return "Liquidator";
    default:
      return "Executor";
  }
};

export function ReviewStep({
  formState,
  client,
  province,
}: ReviewStepProps) {
  const executorTerm = getExecutorTerminology(province);

  // Validation checks
  const validationIssues: string[] = [];
  const warnings: string[] = [];

  // Required validations
  if (!formState.capacityConfirmed) {
    validationIssues.push("Testator capacity not confirmed");
  }
  if (formState.executors.length === 0) {
    validationIssues.push(`No ${executorTerm.toLowerCase()} appointed`);
  }
  if (formState.residuaryShares.length === 0 && formState.beneficiaries.filter(b => b.type === "RESIDUARY").length === 0) {
    validationIssues.push("No residuary beneficiaries specified");
  }

  // Check residuary totals 100%
  const residuaryTotal = formState.residuaryShares.reduce((sum, s) => sum + s.percentage, 0);
  if (formState.residuaryShares.length > 0 && residuaryTotal !== 100) {
    validationIssues.push(`Residuary distribution totals ${residuaryTotal}% (must be 100%)`);
  }

  // Warnings (non-blocking)
  const primaryExecutors = formState.executors.filter(e => e.type === "PRIMARY");
  const alternateExecutors = formState.executors.filter(e => e.type === "ALTERNATE");
  if (primaryExecutors.length > 0 && alternateExecutors.length === 0) {
    warnings.push("No alternate executor appointed - consider adding one");
  }

  // Check for minor children without guardians
  const hasMinorChildren = client?.familyMembers.some(m => {
    if (m.isDeceased || (m.relationship !== "CHILD" && m.relationship !== "STEPCHILD")) return false;
    if (!m.dateOfBirth) return true;
    const age = new Date().getFullYear() - new Date(m.dateOfBirth).getFullYear();
    return age < 18;
  });
  if (hasMinorChildren && formState.guardians.length === 0) {
    warnings.push("Minor children present but no guardian appointed");
  }

  // Format currency
  const formatCurrency = (amount: number | undefined) => {
    if (!amount) return "$0";
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: "CAD",
    }).format(amount);
  };

  const isValid = validationIssues.length === 0;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-2">Review Will</h3>
        <p className="text-sm text-muted-foreground">
          Review all information before creating the will. Ensure all details are accurate.
        </p>
      </div>

      {/* Validation Status */}
      {!isValid && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Issues Found</AlertTitle>
          <AlertDescription>
            <ul className="list-disc list-inside mt-2">
              {validationIssues.map((issue, i) => (
                <li key={i}>{issue}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {warnings.length > 0 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Warnings</AlertTitle>
          <AlertDescription>
            <ul className="list-disc list-inside mt-2">
              {warnings.map((warning, i) => (
                <li key={i}>{warning}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {isValid && warnings.length === 0 && (
        <Alert className="bg-green-50 dark:bg-green-950 border-green-200">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertTitle className="text-green-800 dark:text-green-200">Ready to Create</AlertTitle>
          <AlertDescription className="text-green-700 dark:text-green-300">
            All required information has been provided. Review the details below and click
            &quot;Create Will&quot; to generate the document.
          </AlertDescription>
        </Alert>
      )}

      {/* Review Sections */}
      <Accordion type="multiple" defaultValue={["testator", "executors", "beneficiaries"]} className="w-full">
        {/* Testator Information */}
        <AccordionItem value="testator">
          <AccordionTrigger>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Testator Information
              <Badge variant="outline" className="ml-2">
                {formState.capacityConfirmed ? "Confirmed" : "Not Confirmed"}
              </Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <Card>
              <CardContent className="pt-4">
                {client ? (
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Name</p>
                      <p className="font-medium">
                        {client.firstName} {client.middleName} {client.lastName}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Province</p>
                      <p className="font-medium">{PROVINCE_NAMES[formState.province]}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Will Type</p>
                      <p className="font-medium">{formState.type}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Survivorship Period</p>
                      <p className="font-medium">{formState.commonDisasterDays} days</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Revokes Prior Wills</p>
                      <p className="font-medium">{formState.revokesPriorWills ? "Yes" : "No"}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Marital Status</p>
                      <p className="font-medium">{client.maritalStatus}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground">No client selected</p>
                )}
              </CardContent>
            </Card>
          </AccordionContent>
        </AccordionItem>

        {/* Executors */}
        <AccordionItem value="executors">
          <AccordionTrigger>
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              {executorTerm}s
              <Badge variant="outline" className="ml-2">
                {formState.executors.length} appointed
              </Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              {formState.executors.length === 0 ? (
                <p className="text-muted-foreground text-sm">No {executorTerm.toLowerCase()}s appointed</p>
              ) : (
                formState.executors.map((exec, i) => (
                  <Card key={i}>
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">
                            {exec.isCorporateTrustee
                              ? exec.corporateName
                              : exec.familyMemberId
                              ? "Family Member"
                              : `${exec.firstName} ${exec.lastName}`}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {exec.type} {executorTerm}
                            {exec.canActAlone && " • Can act alone"}
                          </p>
                        </div>
                        <Badge variant="secondary">{exec.type}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Guardians */}
        {formState.guardians.length > 0 && (
          <AccordionItem value="guardians">
            <AccordionTrigger>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Guardians
                <Badge variant="outline" className="ml-2">
                  {formState.guardians.length} appointed
                </Badge>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2">
                {formState.guardians.map((guardian, i) => (
                  <Card key={i}>
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">
                            {guardian.familyMemberId
                              ? "Family Member"
                              : `${guardian.firstName} ${guardian.lastName}`}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {guardian.type} Guardian of {guardian.guardianType}
                            {guardian.guardianFor && ` for ${guardian.guardianFor}`}
                          </p>
                        </div>
                        <Badge variant="secondary">{guardian.type}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Specific Gifts */}
        {formState.gifts.length > 0 && (
          <AccordionItem value="gifts">
            <AccordionTrigger>
              <div className="flex items-center gap-2">
                <Gift className="h-4 w-4" />
                Specific Gifts
                <Badge variant="outline" className="ml-2">
                  {formState.gifts.length} gifts
                </Badge>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2">
                {formState.gifts.map((gift, i) => {
                  const beneficiary = formState.beneficiaries.find(
                    (b) => b.tempId === gift.beneficiaryTempId
                  );
                  const beneficiaryName = beneficiary
                    ? beneficiary.isOrganization
                      ? beneficiary.organizationName
                      : `${beneficiary.firstName} ${beneficiary.lastName}`
                    : "Unknown";

                  return (
                    <Card key={i}>
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{beneficiaryName}</p>
                            <p className="text-sm text-muted-foreground">
                              {gift.type === "SPECIFIC_CASH" && formatCurrency(gift.cashAmount)}
                              {gift.type === "REAL_PROPERTY" && gift.propertyAddress}
                              {gift.type === "SPECIFIC_ASSET" && gift.description}
                              {gift.type === "PERSONAL_PROPERTY" && gift.giftDescription}
                            </p>
                          </div>
                          <Badge variant="outline">{gift.type.replace(/_/g, " ")}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Residuary Distribution */}
        <AccordionItem value="residuary">
          <AccordionTrigger>
            <div className="flex items-center gap-2">
              <PieChart className="h-4 w-4" />
              Residuary Estate
              <Badge
                variant={residuaryTotal === 100 ? "default" : "destructive"}
                className="ml-2"
              >
                {residuaryTotal}%
              </Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              {formState.residuaryShares.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No residuary distribution specified
                </p>
              ) : (
                formState.residuaryShares.map((share, i) => {
                  const beneficiary = formState.beneficiaries.find(
                    (b) => b.tempId === share.beneficiaryTempId
                  );
                  const beneficiaryName = beneficiary
                    ? beneficiary.isOrganization
                      ? beneficiary.organizationName
                      : beneficiary.familyMemberId
                      ? "Family Member"
                      : `${beneficiary.firstName} ${beneficiary.lastName}`
                    : "Unknown";

                  return (
                    <Card key={i}>
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{beneficiaryName}</p>
                            <p className="text-sm text-muted-foreground">
                              {share.distributionMethod === "PER_STIRPES"
                                ? "Per Stirpes"
                                : "Per Capita"}
                            </p>
                          </div>
                          <Badge variant="secondary">{share.percentage}%</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Trusts */}
        {formState.trusts.length > 0 && (
          <AccordionItem value="trusts">
            <AccordionTrigger>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Trust Provisions
                <Badge variant="outline" className="ml-2">
                  {formState.trusts.length} trusts
                </Badge>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2">
                {formState.trusts.map((trust, i) => (
                  <Card key={i}>
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{trust.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {trust.type.replace(/_/g, " ")} •{" "}
                            {trust.beneficiaryNames}
                            {trust.distributionAge && ` • Age ${trust.distributionAge}`}
                          </p>
                        </div>
                        <Badge variant="secondary">{trust.type.replace(/_/g, " ")}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Special Provisions */}
        {(formState.noContestClause ||
          formState.digitalAssetsClause ||
          formState.petProvisions ||
          formState.businessSuccession) && (
          <AccordionItem value="special">
            <AccordionTrigger>
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Special Provisions
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <Card>
                <CardContent className="pt-4 space-y-3 text-sm">
                  {formState.noContestClause && (
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <span>No-contest (in terrorem) clause included</span>
                    </div>
                  )}
                  {formState.digitalAssetsClause && (
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <span>Digital assets provisions included</span>
                    </div>
                  )}
                  {formState.petProvisions && (
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <span>
                        Pet provisions included
                        {formState.petCareFund > 0 && ` (${formatCurrency(formState.petCareFund)} fund)`}
                      </span>
                    </div>
                  )}
                  {formState.businessSuccession && (
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <span>Business succession provisions included</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Funeral Wishes */}
        {(formState.burialPreference || formState.organDonation) && (
          <AccordionItem value="funeral">
            <AccordionTrigger>
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4" />
                Funeral Wishes
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <Card>
                <CardContent className="pt-4 space-y-3 text-sm">
                  {formState.burialPreference && (
                    <div>
                      <p className="text-muted-foreground">Disposition</p>
                      <p className="font-medium">
                        {formState.burialPreference === "BURIAL"
                          ? "Traditional Burial"
                          : formState.burialPreference === "CREMATION"
                          ? "Cremation"
                          : "Body Donation"}
                      </p>
                      {formState.burialLocation && (
                        <p className="text-sm text-muted-foreground">
                          {formState.burialLocation}
                        </p>
                      )}
                    </div>
                  )}
                  {formState.organDonation && (
                    <div className="flex items-center gap-2">
                      <Heart className="h-4 w-4 text-red-500" />
                      <span>Registered organ donor</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>

      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Will Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold">{formState.executors.length}</p>
              <p className="text-sm text-muted-foreground">{executorTerm}s</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{formState.beneficiaries.length}</p>
              <p className="text-sm text-muted-foreground">Beneficiaries</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{formState.gifts.length}</p>
              <p className="text-sm text-muted-foreground">Specific Gifts</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{formState.trusts.length}</p>
              <p className="text-sm text-muted-foreground">Trusts</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
