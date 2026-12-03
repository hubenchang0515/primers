import { URLWrap } from "@/utils/link";
import { Box, Button, Paper, Typography } from "@mui/material";

export default function NotFoundMessage() {
    return (
        <Box component="main" sx={{
            height: '100%',
            boxSizing: 'border-box',
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column',
            p: { xs: 2, sm: 4 },
            bgcolor: 'background.default',
            color: 'text.primary',
            backgroundImage: 'radial-gradient(ellipse at top, rgba(var(--mui-palette-info-mainChannel) / 0.18), transparent 70%)',
        }}>
            <Paper variant="outlined" sx={{
                m: 'auto',
                width: '100%',
                maxWidth: 440,
                boxSizing: 'border-box',
                px: { xs: 2, sm: 4 },
                py: { xs: 4, sm: 6 },
                borderRadius: 3,
                textAlign: 'center',
            }}>
                <Typography component="h1" sx={{ fontSize: 'clamp(1.25rem, 4vw, 2rem)', fontWeight: 700 }}>
                    <Box component="span" sx={{ display: 'block', color: 'primary.dark', fontSize: 'clamp(3.5rem, 12vw, 6rem)', lineHeight: 1.1, mb: 1 }}>
                        404
                    </Box>
                    {' Page not found'}
                </Typography>
                <Button href={URLWrap('/')} variant="contained" disableElevation sx={{ mt: 3, textTransform: 'none' }}>
                    Return to Primers
                </Button>
            </Paper>
        </Box>
    );
}
