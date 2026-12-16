"use client";

import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControlLabel,
  Paper,
  Switch,
  Tooltip,
  Typography,
} from "@mui/material";
import { ContentCopy, OpenInNew } from "@mui/icons-material";
import toast from "react-hot-toast";
import {
  useGetCompanyRecruitmentQuery,
  useUpdateCompanyRecruitmentMutation,
} from "@/redux/slices/apiSlice";
import { useAppSelector } from "@/redux/store";

export default function CompanyRecruitmentSettings({
  companyId,
}: {
  companyId?: string;
}) {
  const user = useAppSelector((state) => state.auth.user);
  const role = String(user?.role || "").toLowerCase();
  const canEdit = role === "admin" || role === "superadmin" || role === "super-admin";
  const {
    data: response,
    isLoading,
    isError,
    error,
  } = useGetCompanyRecruitmentQuery(companyId);
  const [updateSettings, { isLoading: isSaving }] =
    useUpdateCompanyRecruitmentMutation();
  const [driverCopyError, setDriverCopyError] = useState("");
  const [ownerOperatorCopyError, setOwnerOperatorCopyError] = useState("");

  const settings = response?.data;

  const handleToggle = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    try {
      await updateSettings({
        enabled: event.target.checked,
        ...(companyId ? { companyId } : {}),
      }).unwrap();
      toast.success("Recruitment settings updated.");
    } catch (requestError) {
      const message =
        typeof requestError === "object" &&
        requestError !== null &&
        "data" in requestError &&
        typeof requestError.data === "object" &&
        requestError.data !== null &&
        "message" in requestError.data
          ? String(requestError.data.message)
          : "Could not update recruitment settings.";
      toast.error(message);
    }
  };

  const handleOwnerOperatorToggle = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    try {
      await updateSettings({
        ownerOperatorEnabled: event.target.checked,
        ...(companyId ? { companyId } : {}),
      }).unwrap();
      toast.success("Owner Operator recruitment settings updated.");
    } catch (requestError) {
      const message =
        typeof requestError === "object" &&
        requestError !== null &&
        "data" in requestError &&
        typeof requestError.data === "object" &&
        requestError.data !== null &&
        "message" in requestError.data
          ? String(requestError.data.message)
          : "Could not update Owner Operator recruitment.";
      toast.error(message);
    }
  };

  const handleCopy = async () => {
    if (!settings?.publicUrl) return;
    try {
      await navigator.clipboard.writeText(settings.publicUrl);
      setDriverCopyError("");
      toast.success("Application link copied.");
    } catch {
      setDriverCopyError("Could not copy the link. Select and copy it manually.");
    }
  };

  const handleOwnerOperatorCopy = async () => {
    if (!settings?.ownerOperatorPublicUrl) return;
    try {
      await navigator.clipboard.writeText(settings.ownerOperatorPublicUrl);
      setOwnerOperatorCopyError("");
      toast.success("Owner Operator application link copied.");
    } catch {
      setOwnerOperatorCopyError("Could not copy the link. Select and copy it manually.");
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (isError || !settings) {
    const message =
      typeof error === "object" &&
      error !== null &&
      "data" in error &&
      typeof error.data === "object" &&
      error.data !== null &&
      "message" in error.data
        ? String(error.data.message)
        : "Unable to load recruitment settings.";
    return <Alert severity="error">{message}</Alert>;
  }

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", py: { xs: 1, md: 3 } }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Company Recruitment
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Manage public driver applications for {settings.companyName}.
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            lg: "repeat(2, minmax(0, 1fr))",
          },
          gap: { xs: 2, md: 3 },
        }}
      >
        <Paper
          variant="outlined"
          sx={{ p: { xs: 2, sm: 3 }, minWidth: 0, height: "100%", display: "flex", flexDirection: "column" }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between",
              gap: 1,
              flexWrap: "wrap",
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6">Public Driver Applications</Typography>
              <Chip
                size="small"
                label={settings.enabled ? "Recruitment Active" : "Recruitment Paused"}
                color={settings.enabled ? "success" : "warning"}
                sx={{ mt: 1 }}
              />
            </Box>
            <Tooltip
              title={
                canEdit
                  ? ""
                  : "Only Company Admins can toggle recruitment settings"
              }
            >
              <span>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.enabled}
                      onChange={handleToggle}
                      disabled={!canEdit || isSaving}
                      inputProps={{ "aria-label": "Public Driver Applications" }}
                    />
                  }
                  label={isSaving ? "Saving..." : settings.enabled ? "Enabled" : "Disabled"}
                  sx={{ mr: 0 }}
                />
              </span>
            </Tooltip>
          </Box>
          {!settings.enabled && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Applicants visiting this link will be notified that applications
              are temporarily paused.
            </Alert>
          )}

          <Box sx={{ mt: "auto", pt: 3, mb:2, minWidth: 0 }}>
            <Typography variant="h6" gutterBottom>
              Public Application URL
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              Share this link with prospective drivers.
            </Typography>
            <Box
              sx={{
                p: 1.5,
                border: 1,
                borderColor: "divider",
                borderRadius: 1,
                overflowWrap: "anywhere",
              }}
            >
              <Typography
                component="a"
                href={settings.publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ color: "primary.main", textDecoration: "underline" }}
              >
                {settings.publicUrl}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1.5 }}>
              <Button
                variant="outlined"
                startIcon={<ContentCopy />}
                onClick={handleCopy}
                sx={{ minHeight: 44 }}
              >
                Copy Link
              </Button>
              {/* <Button
                variant="outlined"
                component="a"
                href={settings.publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                startIcon={<OpenInNew />}
                sx={{ minHeight: 44 }}
              >
                Open Application
              </Button> */}
            </Box>
            {driverCopyError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {driverCopyError}
              </Alert>
            )}
          </Box>
        </Paper>

        <Paper
          variant="outlined"
          sx={{ p: { xs: 2, sm: 3 }, minWidth: 0, height: "100%", display: "flex", flexDirection: "column" }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between",
              gap: 1,
              flexWrap: "wrap",
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6">Public Owner Operator Applications</Typography>
              <Chip
                size="small"
                label={settings.ownerOperatorEnabled ? "Recruitment Active" : "Recruitment Paused"}
                color={settings.ownerOperatorEnabled ? "success" : "warning"}
                sx={{ mt: 1 }}
              />
            </Box>
            <Tooltip title={canEdit ? "" : "Only Company Admins can toggle recruitment settings"}>
              <span>
                <FormControlLabel
                  control={
                    <Switch
                      checked={Boolean(settings.ownerOperatorEnabled)}
                      onChange={handleOwnerOperatorToggle}
                      disabled={!canEdit || isSaving}
                      inputProps={{ "aria-label": "Public Owner Operator Applications" }}
                    />
                  }
                  label={isSaving ? "Saving..." : settings.ownerOperatorEnabled ? "Enabled" : "Disabled"}
                  sx={{ mr: 0 }}
                />
              </span>
            </Tooltip>
          </Box>

          {!settings.ownerOperatorEnabled && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Applicants visiting this link will be notified that Owner Operator applications are temporarily paused.
            </Alert>
          )}

          <Box sx={{ mt: "auto", pt: 3, minWidth: 0 }}>
            <Typography variant="h6" gutterBottom>
              Owner Operator Public Application URL
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              Share this link with prospective Owner Operators.
            </Typography>
            <Box
              sx={{
                p: 1.5,
                border: 1,
                borderColor: "divider",
                borderRadius: 1,
                overflowWrap: "anywhere",
              }}
            >
              <Typography
                component="a"
                href={settings.ownerOperatorPublicUrl || undefined}
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  color: "primary.main",
                  textDecoration: "underline",
                  overflowWrap: "anywhere",
                }}
              >
                {settings.ownerOperatorPublicUrl || "Application link unavailable"}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1.5 }}>
              <Button
                variant="outlined"
                startIcon={<ContentCopy />}
                onClick={handleOwnerOperatorCopy}
                disabled={!settings.ownerOperatorPublicUrl}
                sx={{ minHeight: 44 }}
              >
                Copy Link
              </Button>
              {/* <Button
                variant="outlined"
                component="a"
                href={settings.ownerOperatorPublicUrl || undefined}
                target="_blank"
                rel="noopener noreferrer"
                startIcon={<OpenInNew />}
                disabled={!settings.ownerOperatorPublicUrl}
                sx={{ minHeight: 44 }}
              >
                Open Application
              </Button> */}
            </Box>
            {ownerOperatorCopyError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {ownerOperatorCopyError}
              </Alert>
            )}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
