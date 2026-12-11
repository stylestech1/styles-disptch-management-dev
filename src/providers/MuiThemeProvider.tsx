"use client";
import { useSelector } from "react-redux";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { CssBaseline } from "@mui/material";
import { RootState, useAppDispatch } from "@/redux/store";
import { useEffect, useMemo } from "react";
import { useGetPaletteQuery } from "@/redux/slices/apiSlice";
import { loadPalettesFromBackend, setPalette } from "@/redux/slices/paletteSlice";
import { TPaletteConfigToPalette } from "@/utils/helperPalette";
import { skipToken } from "@reduxjs/toolkit/query";

export default function MuiThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { currentPalette } = useSelector((state: RootState) => state.palette);
  const dispatch = useAppDispatch();

  const token = useSelector((state: RootState) => state.auth?.token);

  const role = useSelector((state: RootState) => state.auth?.user?.role);

  const isSuperAdmin =
    String(role || "").toLowerCase() === "superadmin" ||
    String(role || "").toLowerCase() === "super-admin";

  const shouldFetchPalette = Boolean(token) && !isSuperAdmin;

  const { data: backendPalettes = [] } = useGetPaletteQuery(
    shouldFetchPalette ? undefined : skipToken
  );


  useEffect(() => {
    if (backendPalettes.length > 0) {
      dispatch(loadPalettesFromBackend(backendPalettes));

      const activePaletteConfig = backendPalettes.find(p => p.active);
      if (activePaletteConfig) {
        const activePalette = TPaletteConfigToPalette(activePaletteConfig);
        dispatch(setPalette(activePalette));
      }
    }
  }, [backendPalettes, dispatch]);

  const muiTheme = useMemo(() => {
    return createTheme({
      shape: {
        borderRadius: 10,
      },
      typography: {
        fontFamily: "Roboto, Arial, Helvetica, sans-serif",
        button: {
          textTransform: "none",
          fontWeight: 700,
        },
      },
      palette: {
        mode: currentPalette.mode,
        primary: {
          main: currentPalette.primary,
          contrastText: "#FFFFFF"
        },
        secondary: {
          main: currentPalette.secondary,
          contrastText: "#FFFFFF"
        },
        background: {
          default: currentPalette.background,
          paper: "#FFFFFF"
        },
        text: {
          primary: currentPalette.text,
          secondary: "#666666"
        },
      },
      components: {
        MuiCssBaseline: {
          styleOverrides: {
            body: {
              backgroundColor: "#f5f7fb",
            },
          },
        },
        MuiButton: {
          defaultProps: {
            disableElevation: true,
          },
          styleOverrides: {
            root: {
              borderRadius: 8,
              minHeight: 40,
              fontWeight: 700,
            },
          },
        },
        MuiTextField: {
          defaultProps: {
            size: "medium",
          },
        },
        MuiOutlinedInput: {
          styleOverrides: {
            root: {
              borderRadius: 8,
              backgroundColor: "#FFFFFF",
            },
          },
        },
        MuiTableContainer: {
          styleOverrides: {
            root: {
              borderRadius: 10,
            },
          },
        },
        MuiTableHead: {
          styleOverrides: {
            root: {
              "& .MuiTableCell-head": {
                position: "sticky",
                top: 0,
                zIndex: 2,
                backgroundColor: "#f8fafc",
              },
            },
          },
        },
        MuiDialog: {
          styleOverrides: {
            paper: {
              borderRadius: 14,
            },
          },
        },
        MuiPaper: {
          styleOverrides: {
            rounded: {
              borderRadius: 12,
            },
          },
        },
      },
    });
  }, [currentPalette]);

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}