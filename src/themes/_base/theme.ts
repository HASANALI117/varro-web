import type { ColorSystemOptions, ThemeOptions } from '@mui/material/styles';
import type {} from '@mui/material/themeCssVarsAugmentation';

const LIST_ICON_WIDTH = 36;

/** Varro headings: condensed Art Deco caps in white (cream is only for card titles). */
export const BRAND_FONT = '"Big Shoulders Display", "Noto Sans", sans-serif';
/** VARRO wordmark next to the logo: always white (header, drawer). */
export const BRAND_WORDMARK = { fontFamily: BRAND_FONT, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', lineHeight: 1, color: '#fff' } as const;
/** Same button shape and feedback as the Varro website. The --varro-* values live in _theme.scss. */
const FOCUS_RING = { outline: 'none', boxShadow: 'var(--varro-focus-ring)' } as const;
const HAIRLINE = '1px solid var(--varro-border)';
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
            main: '#c62828', // Red color
            light: '#f28b8b' // Red text and outlines: readable on the dark background
        },
        divider: 'rgba(204, 194, 245, 0.14)',
        AppBar: {
            defaultBg: 'rgba(12, 13, 27, 0.86)',
            darkBg: 'rgba(12, 13, 27, 0.86)'
        },
        FilledInput: {
            bg: '#14162c',
            hoverBg: '#14162c',
            disabledBg: 'rgba(20, 22, 44, 0.5)'
        },
        Button: { // Varro: secondary buttons in card navy / plum
            inheritContainedBg: '#38365d',
            inheritContainedHoverBg: '#4b2f54'
        }
    }
};

/** The default customizations to the default MUI theme. */
export const DEFAULT_THEME_OPTIONS: ThemeOptions = {
    shape: {
        borderRadius: 10
    },
    typography: {
        fontFamily: '"Noto Sans", sans-serif',
        button: {
            fontWeight: 700,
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
                root: {
                    border: HAIRLINE
                },
                message: {
                    // NOTE: This seems like a bug. Block content does not fill the container width.
                    flexGrow: 1
                }
            }
        },
        MuiAppBar: {
            styleOverrides: {
                colorDefault: {
                    borderBottom: HAIRLINE,
                    backdropFilter: 'blur(16px)'
                },
                colorTransparent: ({ theme }) => ({
                    borderBottom: '1px solid transparent',
                    color: theme.vars.palette.text.primary
                })
            }
        },
        MuiButton: {
            defaultProps: {
                variant: 'contained'
            },
            styleOverrides: {
                root: { // Varro: pill buttons
                    borderRadius: 999,
                    '&.Mui-focusVisible': FOCUS_RING
                },
                contained: {
                    boxShadow: 'none'
                }
            },
            variants: [
                {
                    props: { variant: 'contained', color: 'primary' },
                    style: ({ theme }) => ({
                        '&:hover': {
                            backgroundColor: theme.vars.palette.primary.light,
                            boxShadow: '0 10px 28px rgba(255, 178, 198, 0.24)'
                        }
                    })
                },
                {
                    props: { variant: 'outlined', color: 'error' },
                    style: ({ theme }) => ({
                        borderColor: theme.vars.palette.error.light,
                        color: theme.vars.palette.error.light
                    })
                },
                {
                    props: ({ size, variant }) => size === 'medium' && variant !== 'text',
                    style: {
                        minHeight: 40,
                        paddingInline: 20
                    }
                },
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
        MuiCard: {
            styleOverrides: {
                root: {
                    border: HAIRLINE,
                    borderRadius: 'var(--varro-radius-panel)'
                }
            }
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    fontWeight: 600
                }
            }
        },
        MuiDialog: {
            styleOverrides: {
                paper: {
                    border: '1px solid var(--varro-border-strong)',
                    borderRadius: 'var(--varro-radius-panel)',
                    backgroundColor: 'var(--varro-surface)'
                }
            }
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    border: 0,
                    borderInlineEnd: HAIRLINE,
                    borderRadius: 0,
                    backgroundColor: 'var(--varro-surface)'
                }
            }
        },
        MuiFilledInput: {
            defaultProps: {
                disableUnderline: true
            },
            styleOverrides: {
                root: ({ theme }) => ({
                    border: '1px solid var(--varro-border-strong)',
                    borderRadius: 'var(--varro-radius-field)',
                    transition: 'border-color 180ms, box-shadow 180ms',
                    '&:hover:not(.Mui-disabled)': {
                        borderColor: 'rgba(204, 194, 245, 0.4)'
                    },
                    '&.Mui-focused': {
                        borderColor: theme.vars.palette.secondary.main,
                        boxShadow: '0 0 0 3px rgba(255, 173, 54, 0.22)'
                    },
                    '&.Mui-error': {
                        borderColor: theme.vars.palette.error.light
                    }
                })
            }
        },
        MuiInputLabel: {
            styleOverrides: {
                root: ({ theme }) => ({
                    '&.Mui-focused:not(.Mui-error)': {
                        color: theme.vars.palette.secondary.main
                    }
                })
            }
        },
        MuiFormControl: {
            defaultProps: {
                variant: 'filled'
            }
        },
        MuiFormHelperText: {
            styleOverrides: {
                root: {
                    marginInline: 2,
                    fontSize: '0.94rem'
                }
            }
        },
        MuiTextField: {
            defaultProps: {
                variant: 'filled'
            }
        },
        MuiIconButton: {
            styleOverrides: {
                root: {
                    '&.Mui-focusVisible': FOCUS_RING
                }
            }
        },
        MuiLinearProgress: {
            styleOverrides: {
                root: {
                    borderRadius: 999
                }
            }
        },
        MuiListItemButton: {
            styleOverrides: {
                root: ({ theme }) => ({
                    marginInline: 8,
                    borderRadius: 'var(--varro-radius-field)',
                    '&.Mui-focusVisible': FOCUS_RING,
                    '&.Mui-selected, &.Mui-selected:hover': {
                        backgroundColor: theme.vars.palette.Button.inheritContainedBg,
                        color: theme.vars.palette.common.white,
                        '& .MuiListItemIcon-root': {
                            color: theme.vars.palette.primary.main
                        }
                    }
                })
            }
        },
        MuiListItemIcon: {
            styleOverrides: {
                root: {
                    minWidth: LIST_ICON_WIDTH
                }
            }
        },
        MuiMenu: {
            styleOverrides: {
                paper: {
                    border: '1px solid var(--varro-border-strong)',
                    borderRadius: 14,
                    boxShadow: 'var(--varro-shadow)'
                },
                list: {
                    paddingBlock: 6
                }
            }
        },
        MuiMenuItem: {
            styleOverrides: {
                root: {
                    marginInline: 6,
                    borderRadius: 8
                }
            }
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    // Varro: flat panels; MUI lightens them with a white overlay per elevation
                    backgroundImage: 'none'
                }
            }
        },
        MuiTab: {
            styleOverrides: {
                root: {
                    fontWeight: 700,
                    '&.Mui-focusVisible': FOCUS_RING
                }
            }
        },
        MuiTooltip: {
            styleOverrides: {
                tooltip: ({ theme }) => ({
                    border: '1px solid var(--varro-border-strong)',
                    borderRadius: 8,
                    backgroundColor: theme.vars.palette.Button.inheritContainedBg,
                    fontSize: '0.8rem'
                })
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
