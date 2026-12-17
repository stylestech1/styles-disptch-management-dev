"use client";

import { FormEvent, useState } from "react";
import { useParams } from "next/navigation";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Container,
    Paper,
    TextField,
    Typography,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { useGetCompanyRecruitmentQuery } from "@/redux/slices/apiSlice";

type OwnerOperatorForm = {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    currentLocation: string;
    cdlExperienceYears: string;
    truckYear: string;
    truckMake: string;
    truckModel: string;
    preferredOperatingArea: string;
};

const emptyForm: OwnerOperatorForm = {
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    currentLocation: "",
    cdlExperienceYears: "",
    truckYear: "",
    truckMake: "",
    truckModel: "",
    preferredOperatingArea: "",
};

export default function PublicOwnerOperatorApplication() {
    const { slug } = useParams<{ slug: string }>();
    const {
        data: recruitmentResponse,
        isLoading: isCheckingRecruitment,
        isError: recruitmentStatusError,
    } = useGetCompanyRecruitmentQuery();
    const recruitmentEnabled = recruitmentResponse?.data.ownerOperatorEnabled;
    const [form, setForm] = useState(emptyForm);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [formError, setFormError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [outcome, setOutcome] = useState<"success" | "paused" | "invalid" | null>(null);

    if (isCheckingRecruitment) {
        return (
            <Container maxWidth="sm" sx={{ py: 8, display: "flex", justifyContent: "center" }}>
                <CircularProgress />
            </Container>
        );
    }

    if (recruitmentStatusError || typeof recruitmentEnabled !== "boolean") {
        return (
            <Container maxWidth="sm" sx={{ py: 8 }}>
                <Alert severity="error">
                    Could not verify whether Owner Operator applications are open. Please try again later.
                </Alert>
            </Container>
        );
    }

    if (!recruitmentEnabled) {
        return (
            <Container maxWidth="sm" sx={{ py: 8 }}>
                <Alert severity="info">
                    <Typography variant="h6">Applications Currently Paused</Typography>
                    This company is not currently accepting Owner Operator applications. Please check back later.
                </Alert>
            </Container>
        );
    }

    const setField = (field: keyof OwnerOperatorForm, value: string) => {
        setForm((current) => ({ ...current, [field]: value }));
        setFieldErrors((current) => ({ ...current, [field]: "" }));
    };

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setFormError("");
        const errors: Record<string, string> = {};

        (["firstName", "lastName", "phone", "email", "currentLocation", "cdlExperienceYears", "truckYear", "truckMake", "truckModel", "preferredOperatingArea"] as const).forEach((field) => {
            if (!String(form[field]).trim()) errors[field] = "This field is required.";
        });
        if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
            errors.email = "Enter a valid email address.";
        }
        if (form.cdlExperienceYears && (!/^\d+$/.test(form.cdlExperienceYears) || Number(form.cdlExperienceYears) < 0)) {
            errors.cdlExperienceYears = "Enter a whole number of 0 or more.";
        }
        const truckYear = Number(form.truckYear);
        if (form.truckYear && (!Number.isInteger(truckYear) || truckYear < 1900 || truckYear > new Date().getFullYear() + 1)) {
            errors.truckYear = `Enter a year from 1900 to ${new Date().getFullYear() + 1}.`;
        }

        setFieldErrors(errors);
        if (Object.keys(errors).length) {
            setFormError("Please review the highlighted fields.");
            return;
        }

        setIsSubmitting(true);
        try {
            const baseUrl = (process.env.NEXT_PUBLIC_API_URL || window.location.origin).replace(/\/+$/, "");
            const response = await fetch(`${baseUrl}/api/v1/owner-operators/public/${encodeURIComponent(slug)}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    firstName: form.firstName.trim(),
                    lastName: form.lastName.trim(),
                    phone: form.phone.trim(),
                    email: form.email.trim(),
                    currentLocation: form.currentLocation.trim(),
                    cdlExperienceYears: Number(form.cdlExperienceYears),
                    truckYear,
                    truckMake: form.truckMake.trim(),
                    truckModel: form.truckModel.trim(),
                    preferredOperatingArea: form.preferredOperatingArea.trim(),
                }),
            });
            const result = await response.json().catch(() => ({}));

            if (response.status === 403) {
                setOutcome("paused");
                return;
            }
            if (response.status === 404) {
                setOutcome("invalid");
                return;
            }
            if (!response.ok) {
                const serverErrors = Array.isArray(result.errors)
                    ? result.errors.reduce((all: Record<string, string>, item: { path?: string; msg?: string }) => {
                        if (item.path) all[item.path] = item.msg || "Invalid value.";
                        return all;
                    }, {})
                    : {};
                setFieldErrors(serverErrors);
                setFormError(result.message || "We could not submit your application.");
                return;
            }
            setOutcome("success");
        } catch {
            setFormError("Unable to reach the application service. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (outcome === "success") {
        return (
            <Container maxWidth="sm" sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
                <Paper sx={{ p: 5, textAlign: "center", width: "100%" }}>
                    <CheckCircleOutlineIcon color="success" sx={{ fontSize: 64 }} />
                    <Typography variant="h4" sx={{ mt: 2, mb: 1 }}>Application Submitted</Typography>
                    <Typography color="text.secondary">Thank you. Our team will review your Owner Operator application.</Typography>
                </Paper>
            </Container>
        );
    }

    if (outcome === "paused") {
        return <Container maxWidth="sm" sx={{ py: 8 }}><Alert severity="info"><Typography variant="h6">Applications Currently Paused</Typography>This company is not currently accepting Owner Operator applications.</Alert></Container>;
    }

    if (outcome === "invalid") {
        return <Container maxWidth="sm" sx={{ py: 8 }}><Alert severity="error">This application link is invalid or the company was not found.</Alert></Container>;
    }

    const fields: { field: keyof OwnerOperatorForm; label: string; type?: string }[] = [
        { field: "firstName", label: "First Name" },
        { field: "lastName", label: "Last Name" },
        { field: "phone", label: "Phone" },
        { field: "email", label: "Email", type: "email" },
        { field: "currentLocation", label: "Current Location" },
        { field: "cdlExperienceYears", label: "CDL Experience Years", type: "number" },
        { field: "truckYear", label: "Truck Year", type: "number" },
        { field: "truckMake", label: "Truck Make" },
        { field: "truckModel", label: "Truck Model" },
        { field: "preferredOperatingArea", label: "Preferred Operating Area" },
    ];

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "#f4f6f9", py: { xs: 3, md: 6 } }}>
            <Container maxWidth="md">
                <Paper sx={{ p: { xs: 2.5, md: 4 }, borderRadius: 3 }}>
                    <Typography variant="h4" sx={{ mb: 1 }} fontWeight={700}>Owner Operator Application</Typography>
                    <Typography color="text.secondary" sx={{ mb: 3 }}>Complete all fields to submit your application.</Typography>
                    {formError && <Alert severity="error" sx={{ mb: 2 }}>{formError}</Alert>}
                    <Box component="form" onSubmit={submit}>
                        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                            {fields.map(({ field, label, type }) => (
                                <TextField
                                    key={field}
                                    fullWidth
                                    required
                                    type={type || "text"}
                                    label={label}
                                    value={form[field]}
                                    onChange={(event) => setField(field, event.target.value)}
                                    error={Boolean(fieldErrors[field])}
                                    helperText={fieldErrors[field] || ""}
                                    inputProps={field === "cdlExperienceYears" ? { min: 0 } : field === "truckYear" ? { min: 1900, max: new Date().getFullYear() + 1 } : undefined}
                                />
                            ))}
                        </Box>
                        <Button type="submit" variant="contained" size="large" disabled={isSubmitting} sx={{ mt: 3, minWidth: 180 }}>
                            {isSubmitting ? "Submitting..." : "Submit Application"}
                        </Button>
                    </Box>
                </Paper>
            </Container>
        </Box>
    );
}
