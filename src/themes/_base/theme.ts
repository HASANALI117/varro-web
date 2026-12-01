import type { ColorSystemOptions, ThemeOptions } from '@mui/material/styles';
import type {} from '@mui/material/themeCssVarsAugmentation';

const LIST_ICON_WIDTH = 36;

/** Varro headings: condensed Art Deco caps in white (cream is only for card titles). */
export const BRAND_FONT = '"Big Shoulders Display", "Noto Sans", sans-serif';
/** VARRO wordmark next to the logo: always white (header, drawer). */
export const BRAND_WORDMARK = { fontFamily: BRAND_FONT, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', lineHeight: 1, color: '#fff' } as const;
const BRAND_HEADING = { fontFamily: BRAND_FONT, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.02em', color: '#fff' } as const;

/** The default "Dark" color scheme. */
export const DEFAULT_COLOR_SCHEME: ColorSystemOptions = {
    palette: {
        mode: 'dark',
        primary: {
            main: '#ffb2c6',
            contrastText: '#0c0d1b' // Varro: navy ink on pastel pink, ~10:1
        },
        secondary: {
            main: '#ffad36', // Varro gold: active states
            contrastText: '#0c0d1b'
        },
        background: {
            default: '#0c0d1b', // Varro navy ink background
            paper: '#21254c'
        },
        text: {
            secondary: '#ccc2f5' // Varro lavender
        },
        action: {
            selectedOpacity: 0.2
        },
        info: {
            main: '#ccc2f5' // Varro lavender instead of MUI light blue
        },
        starIcon: {
            main: '#f2b01e' // Yellow color
        },
        error: {
            main: '#c62828' // Red color
        },
        AppBar: {
            defaultBg: '#21254c'
        },
        Button: { // Varro: secondary buttons in card navy / plum
            inheritContainedBg: '#38365d',
            inheritContainedHoverBg: '#4b2f54'
        }
    }
};

/** The default customizations to the default MUI theme. */
export const DEFAULT_THEME_OPTIONS: ThemeOptions = {
    typography: {
        fontFamily: '"Noto Sans", sans-serif',
        button: {
            textTransform: 'none'
        },
        h1: { ...BRAND_HEADING, fontSize: '2.2rem' },
        h2: { ...BRAND_HEADING, fontSize: '1.9rem' },
        h3: { ...BRAND_HEADING, fontSize: '1.5rem' },
        h4: { ...BRAND_HEADING, fontSize: '2.2rem' },
        h5: { ...BRAND_HEADING, fontSize: '1.6rem' },
        h6: { ...BRAND_HEADING, fontSize: '1.3rem' }
    },
    components: {
        MuiAlert: {
            styleOverrides: {
                message: {
                    // NOTE: This seems like a bug. Block content does not fill the container width.
                    flexGrow: 1
                }
            }
        },
        MuiAppBar: {
            styleOverrides: {
                colorTransparent: ({ theme }) => ({
                    color: theme.vars.palette.text.primary
                })
            }
        },
        MuiButton: {
            defaultProps: {
                variant: 'contained'
            },
            styleOverrides: {
                root: { borderRadius: 999 } // Varro: pill buttons
            },
            variants: [
                {
                    props: {
                        size: 'large'
                    },
                    style: {
                        fontSize: '1rem',
                        fontWeight: 'bold'
                    }
                }
            ]
        },
        MuiFormControl: {
            defaultProps: {
                variant: 'filled'
            }
        },
        MuiFormHelperText: {
            styleOverrides: {
                root: {
                    fontSize: '1rem'
                }
            }
        },
        MuiTextField: {
            defaultProps: {
                variant: 'filled'
            }
        },
        MuiListItemIcon: {
            styleOverrides: {
                root: {
                    minWidth: LIST_ICON_WIDTH
                }
            }
        },
        MuiListSubheader: {
            styleOverrides: {
                root: {
                    // NOTE: Added for drawer subheaders, but maybe it won't work in other cases?
                    backgroundColor: 'inherit',
                    position: 'initial'
                }
            }
        },
        MuiListItemText: {
            styleOverrides: {
                inset: {
                    paddingLeft: LIST_ICON_WIDTH
                }
            }
        }
    }
};
